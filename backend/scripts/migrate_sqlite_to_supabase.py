"""Copy the app's SQLite tables into an empty Supabase PostgreSQL database."""

import argparse
import asyncio
import sqlite3
import sys
from contextlib import ExitStack
from pathlib import Path

from sqlalchemy import MetaData, URL, create_engine, func, insert, select, text
from sqlalchemy.ext.asyncio import AsyncEngine

BACKEND_DIR = Path(__file__).resolve().parents[1]
PROJECT_ROOT = BACKEND_DIR.parent
sys.path.insert(0, str(BACKEND_DIR))

import app.models  # noqa: E402,F401 - registers models on Base.metadata
from app.database import Base, engine  # noqa: E402

BATCH_SIZE = 500


def parse_args():
    parser = argparse.ArgumentParser(
        description="Copy all supported tables from SQLite into an empty Supabase database."
    )
    parser.add_argument(
        "--source",
        type=Path,
        default=PROJECT_ROOT / "leads.db",
        help="Primary SQLite database to copy (default: repository-root leads.db)",
    )
    parser.add_argument(
        "--whatsapp-source",
        type=Path,
        default=PROJECT_ROOT / "whatsapp_agent.db",
        help="WhatsApp agent SQLite database to include (default: repository-root whatsapp_agent.db)",
    )
    return parser.parse_args()


async def migrate(source_paths: list[Path], target_engine: AsyncEngine) -> dict:
    source_paths = [path.resolve() for path in source_paths]
    for source_path in source_paths:
        if not source_path.is_file():
            raise FileNotFoundError(f"SQLite source database does not exist: {source_path}")
    target_is_postgres = target_engine.url.drivername.startswith("postgresql")
    if not target_is_postgres and not target_engine.url.drivername.startswith("sqlite"):
        raise RuntimeError(
            "Migration target must be Supabase PostgreSQL."
        )

    source_engines = []
    copied_counts = {}
    try:
        source_tables = {}
        with ExitStack() as stack:
            for source_path in source_paths:
                source_engine = create_engine(
                    URL.create("sqlite", database=str(source_path)),
                    creator=lambda path=source_path: sqlite3.connect(
                        f"{path.as_uri()}?mode=ro", uri=True
                    ),
                )
                source_engines.append(source_engine)
                source_connection = stack.enter_context(source_engine.connect())
                source_metadata = MetaData()
                source_metadata.reflect(bind=source_connection)
                for table_name, source_table in source_metadata.tables.items():
                    if table_name in source_tables:
                        raise RuntimeError(
                            f"Multiple SQLite sources contain the '{table_name}' table."
                        )
                    source_tables[table_name] = (source_connection, source_table)

            target_tables = Base.metadata.tables

            for table_name, (_, source_table) in source_tables.items():
                target_table = target_tables.get(table_name)
                if target_table is None:
                    continue
                missing_columns = sorted(set(source_table.c.keys()) - set(target_table.c.keys()))
                if missing_columns:
                    raise RuntimeError(
                        f"SQLite table '{table_name}' has columns absent from the "
                        f"Postgres schema: {', '.join(missing_columns)}"
                    )

            migration_metadata = MetaData()
            for table in Base.metadata.sorted_tables:
                table.to_metadata(migration_metadata)
            for table_name, (_, source_table) in source_tables.items():
                if table_name not in migration_metadata.tables:
                    source_table.to_metadata(migration_metadata)

            async with target_engine.begin() as target_connection:
                await target_connection.run_sync(migration_metadata.create_all)

                nonempty_tables = []
                for table in migration_metadata.sorted_tables:
                    count = await target_connection.scalar(
                        select(func.count()).select_from(table)
                    )
                    if count:
                        nonempty_tables.append(f"{table.name} ({count} rows)")
                if nonempty_tables:
                    raise RuntimeError(
                        "Supabase app tables are not empty. No data was copied. "
                        "Use a fresh database or resolve these tables first: "
                        + ", ".join(nonempty_tables)
                    )

                for target_table in migration_metadata.sorted_tables:
                    source_details = source_tables.get(target_table.name)
                    if source_details is None:
                        continue
                    source_connection, source_table = source_details

                    result = source_connection.execute(select(source_table))
                    copied = 0
                    while True:
                        rows = result.mappings().fetchmany(BATCH_SIZE)
                        if not rows:
                            break
                        batch = [dict(row) for row in rows]
                        await target_connection.execute(insert(target_table), batch)
                        copied += len(batch)
                    copied_counts[target_table.name] = copied

                if target_is_postgres:
                    for target_table in migration_metadata.sorted_tables:
                        primary_key = list(target_table.primary_key.columns)
                        if len(primary_key) != 1:
                            continue
                        column = primary_key[0]
                        if column.type.python_type is not int or column.autoincrement is False:
                            continue
                        max_id = await target_connection.scalar(
                            select(func.max(column))
                        )
                        if max_id is None:
                            continue
                        sequence_name = await target_connection.scalar(
                            text(
                                "SELECT pg_get_serial_sequence(:table_name, :column_name)"
                            ),
                            {"table_name": target_table.name, "column_name": column.name},
                        )
                        if sequence_name:
                            await target_connection.execute(
                                text(
                                    "SELECT setval(CAST(:sequence_name AS regclass), :max_id, true)"
                                ),
                                {"sequence_name": sequence_name, "max_id": max_id},
                            )
    finally:
        for source_engine in source_engines:
            source_engine.dispose()

    return copied_counts


async def main():
    args = parse_args()
    if not engine.url.drivername.startswith("postgresql"):
        raise RuntimeError(
            "Supabase PostgreSQL is not configured. Set DATABASE_URL in the "
            "repository-root .env file, then run this script again."
        )
    try:
        copied_counts = await migrate([args.source, args.whatsapp_source], engine)
        total_rows = sum(copied_counts.values())
        print(f"Migration complete: copied {total_rows} rows across all project tables.")
        for table_name, count in copied_counts.items():
            print(f"  {table_name}: {count}")
    finally:
        await engine.dispose()


if __name__ == "__main__":
    asyncio.run(main())
