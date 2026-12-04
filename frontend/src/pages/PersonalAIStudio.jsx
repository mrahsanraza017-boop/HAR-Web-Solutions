import React, { useState, useEffect, useRef } from 'react';
import { 
  Bot, 
  Send, 
  Sparkles, 
  User, 
  Zap, 
  CheckCircle2, 
  Key, 
  ShieldCheck, 
  Radio, 
  Plus, 
  MessageSquare, 
  Trash2, 
  Pin, 
  Search, 
  Volume2, 
  VolumeX, 
  Mic, 
  MicOff, 
  BrainCircuit, 
  Settings, 
  Database, 
  Wrench, 
  Layers, 
  ChevronRight, 
  Menu, 
  X, 
  Clock, 
  Copy, 
  Check, 
  Edit3, 
  AlertTriangle,
  Play,
  Pause,
  Sliders,
  FolderGit2,
  FileText,
  FileCode,
  Film,
  Clapperboard,
  Music,
  Paperclip,
  UploadCloud,
  ExternalLink,
  Eye,
  Download,
  FolderOpen,
  File,
  Filter,
  Image as ImageIcon,
  MessageCircle,
  FileSpreadsheet,
  HardDrive,
  Cloud,
  RefreshCw,
  AlertCircle,
  Archive,
  FolderCheck,
  Wand2,
  Scissors,
  Maximize2,
  SunMedium,
  ZoomIn,
  Palette,
  RotateCcw,
  FastForward,
  Type,
  Square,
  Move,
  Crop,
  RotateCw,
  Lock,
  Unlock,
  ZoomOut
} from 'lucide-react';
import { 
  sendPersonalAIChat, 
  fetchPersonalAIConversations, 
  createPersonalAIConversation, 
  fetchPersonalAIConversation, 
  updatePersonalAIConversation, 
  deletePersonalAIConversation, 
  fetchPersonalAIMemory, 
  savePersonalAIMemory, 
  deletePersonalAIMemory, 
  fetchPersonalAITasks,
  createPersonalAITask,
  updatePersonalAITask,
  deletePersonalAITask,
  fetchPersonalAssistantBriefing,
  fetchPersonalAIProvidersStatus, 
  updatePersonalAIBrainKeys,
  transcribePersonalAIVoice, 
  fetchPersonalAITools, 
  executePersonalAITool,
  uploadPersonalAIFile,
  fetchPersonalAIFiles,
  fetchPersonalAIFileDetail,
  deletePersonalAIFile,
  fetchPersonalAIStorageStatus,
  initPersonalAIStorageFolders,
  connectPersonalAIStorageCredentials,
  fetchPersonalAIStoredAssets,
  uploadPersonalAIStoredAsset,
  syncPersonalAIFileToDrive,
  deletePersonalAIStoredAsset,
  cleanupPersonalAITemporaryFiles,
  updatePersonalAIRetentionPolicy,
  enhancePersonalAIImagePrompt,
  generatePersonalAIImages,
  editPersonalAIImage,
  fetchPersonalAIImageStudioHistory,
  configurePersonalAICreativeProviders,
  planPersonalAIVideoScript,
  generatePersonalAIVideo,
  editPersonalAIVideo,
  fetchPersonalAIVideoProjects,
  fetchPersonalAIVideoProject,
  configurePersonalAIVideoProviders,
  fetchPersonalAIVideoProvidersConfig,
  createPersonalAIImageProject,
  fetchPersonalAIImageProjects,
  fetchPersonalAIImageProject,
  updatePersonalAIImageProject,
  deletePersonalAIImageProject,
  transformPersonalAIImageLayer,
  exportPersonalAIImageProject,
  fetchPersonalAICreatorTemplates,
  fetchPersonalAICreatorFiles,
  fetchPersonalAICreatorFile,
  generatePersonalAICreatorFile,
  updatePersonalAICreatorFile,
  deletePersonalAICreatorFile,
  exportPersonalAICreatorFile,
  fetchPersonalAIWorkflowPresets,
  fetchPersonalAIWorkflows,
  createPersonalAIWorkflow,
  fetchPersonalAIWorkflow,
  updatePersonalAIWorkflow,
  deletePersonalAIWorkflow,
  triggerPersonalAIWorkflowRun,
  fetchPersonalAIWorkflowRun,
  fetchGoogleDriveStatus,
  syncGoogleDriveDatabase,
  restoreGoogleDriveDatabase
} from '../api';

const STUDIO_NAVIGATION = [
  { id: 'chat', label: '1. Personal AI Chat', badge: 'Active Phase 1', icon: Bot, active: true },
  { id: 'files', label: '2. Multimodal Analysis', badge: 'Active Phase 2', icon: Layers, active: true },
  { id: 'storage', label: '3. Google Drive Storage', badge: 'Active Phase 3', icon: Database, active: true },
  { id: 'image_gen', label: '4. Image Generation Studio', badge: 'Active Phase 4', icon: Sparkles, active: true },
  { id: 'video_gen', label: '5. Video Generation Studio', badge: 'Active Phase 5', icon: Film, active: true },
  { id: 'image_editor', label: '8. Image Editor & Canvas', badge: 'Active Phase 8', icon: Edit3, active: true },
  { id: 'file_creator', label: '9. Universal File Creator', badge: 'Active Phase 9', icon: FolderGit2, active: true },
  { id: 'automations', label: '10. Automations & Workflows', badge: 'Active Phase 10', icon: BrainCircuit, active: true }
];

const FOLDER_DESCRIPTIONS = {
  "Images": "Visual references, portraits, and creative artwork",
  "Generated-Videos": "Rendered video creations and final exports",
  "Video-Projects": "Timeline project files, Remotion & FFmpeg definitions",
  "Raw-Recordings": "Camera captures, voice dictations & screen recordings",
  "Audio": "Synthesized voices, music tracks & audio effects",
  "Documents": "Briefs, PDFs, research analyses & contracts",
  "Client-Projects": "Client deliverables, websites & repositories",
  "Exports": "Finished production packages & distribution archives",
  "Backups": "System configurations, memory & database snapshots",
  "Temporary-Files": "Scratch assets & render buffers (auto-cleaned)"
};

const IMAGE_STYLES = [
  { id: 'photorealistic', label: 'Photorealistic 8K', icon: '📷' },
  { id: 'cinematic', label: 'Cinematic Movie Still', icon: '🎬' },
  { id: 'product_ad', label: 'Luxury Product Ad', icon: '💎' },
  { id: 'portrait', label: 'Studio Portrait', icon: '👤' },
  { id: 'architecture', label: 'Modern Architecture', icon: '🏛️' },
  { id: 'vector', label: 'Vector Graphic / Logo', icon: '🎨' },
  { id: 'artistic', label: 'Master Oil Painting', icon: '🖌️' },
  { id: '3d_render', label: '3D Octane Render', icon: '🧊' }
];

const ASPECT_RATIOS = [
  { id: '1:1', label: '1:1 Square', dims: '1024x1024' },
  { id: '16:9', label: '16:9 Landscape', dims: '1344x768' },
  { id: '9:16', label: '9:16 Story/Reel', dims: '768x1344' },
  { id: '4:5', label: '4:5 Instagram', dims: '896x1152' },
  { id: '3:2', label: '3:2 Photography', dims: '1216x832' },
  { id: '21:9', label: '21:9 Ultra-Wide', dims: '1536x640' }
];

export default function PersonalAIStudio({ isStandalonePage = false }) {
  // Navigation & Layout States
  const [activeView, setActiveView] = useState('chat'); // 'chat' | 'files' | 'storage' | 'image_gen'
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeBrain, setActiveBrain] = useState('auto'); // 'auto' | 'groq' | 'gemini'
  const [autoVoiceReply, setAutoVoiceReply] = useState(false);

  // Conversations State (Phase 1)
  const [conversations, setConversations] = useState([]);
  const [activeConvId, setActiveConvId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [loadingConversations, setLoadingConversations] = useState(false);

  // Chat State (Phase 1)
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loadingReply, setLoadingReply] = useState(false);
  const [directiveOverride, setDirectiveOverride] = useState('');
  const [copiedIndex, setCopiedIndex] = useState(null);
  const chatBottomRef = useRef(null);

  // Multimodal File Uploads & Pending Attachments State (Phase 2)
  const [pendingFiles, setPendingFiles] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  // Multimodal Asset Library State (Phase 2)
  const [libraryFiles, setLibraryFiles] = useState([]);
  const [libraryFilter, setLibraryFilter] = useState('all');
  const [librarySearch, setLibrarySearch] = useState('');
  const [loadingLibrary, setLoadingLibrary] = useState(false);
  const [selectedFileModal, setSelectedFileModal] = useState(null);

  // Storage & Google Drive State (Phase 3)
  const [storageStatus, setStorageStatus] = useState(null);
  const [loadingStorage, setLoadingStorage] = useState(false);
  const [selectedStorageFolder, setSelectedStorageFolder] = useState('all');
  const [storedAssets, setStoredAssets] = useState([]);
  const [storageSearch, setStorageSearch] = useState('');
  const [showDriveConfigModal, setShowDriveConfigModal] = useState(false);
  const [driveEmailInput, setDriveEmailInput] = useState('meharhammad994@gmail.com');
  const [driveClientIdInput, setDriveClientIdInput] = useState('');
  const [driveClientSecretInput, setDriveClientSecretInput] = useState('');
  const [driveAccessTokenInput, setDriveAccessTokenInput] = useState('');
  const [savingDriveConfig, setSavingDriveConfig] = useState(false);
  const [tempRetentionDays, setTempRetentionDays] = useState(30);
  const [rawRetentionDays, setRawRetentionDays] = useState(365);
  const [cleaningTemp, setCleaningTemp] = useState(false);
  const [syncingFileId, setSyncingFileId] = useState(null);

  // Image Generation & Editing Studio State (Phase 4)
  const [imagePrompt, setImagePrompt] = useState('');
  const [enhancedImagePrompt, setEnhancedImagePrompt] = useState('');
  const [negativeImagePrompt, setNegativeImagePrompt] = useState('');
  const [imageStyle, setImageStyle] = useState('photorealistic');
  const [imageAspectRatio, setImageAspectRatio] = useState('1:1');
  const [imageVariations, setImageVariations] = useState(1);
  const [imageProvider, setImageProvider] = useState('auto');
  const [selectedReferenceFiles, setSelectedReferenceFiles] = useState([]);
  const [isEnhancingPrompt, setIsEnhancingPrompt] = useState(false);
  const [isGeneratingImages, setIsGeneratingImages] = useState(false);
  const [generatedImagesList, setGeneratedImagesList] = useState([]);
  const [activeGenerationMeta, setActiveGenerationMeta] = useState(null);
  const [imageStudioHistory, setImageStudioHistory] = useState([]);
  const [isEditingImage, setIsEditingImage] = useState(false);
  const [selectedEditImage, setSelectedEditImage] = useState(null);
  const [showCreativeProvidersModal, setShowCreativeProvidersModal] = useState(false);
  const [falKeyInput, setFalKeyInput] = useState('');
  const [replicateTokenInput, setReplicateTokenInput] = useState('');
  const [stabilityKeyInput, setStabilityKeyInput] = useState('');
  const [savingCreativeKeys, setSavingCreativeKeys] = useState(false);

  // Video Generation & Editing Studio State (Phase 5)
  const [videoPrompt, setVideoPrompt] = useState('');
  const [videoDuration, setVideoDuration] = useState(15); // 15 to 12000 seconds (200 minutes)
  const [videoAspectRatio, setVideoAspectRatio] = useState('16:9');
  const [videoResolution, setVideoResolution] = useState('1080p');
  const [videoStyle, setVideoStyle] = useState('cinematic');
  const [videoProvider, setVideoProvider] = useState('auto');
  const [videoScript, setVideoScript] = useState(null);
  const [isPlanningScript, setIsPlanningScript] = useState(false);
  const [isGeneratingVideo, setIsGeneratingVideo] = useState(false);
  const [currentVideoProject, setCurrentVideoProject] = useState(null);
  const [videoProjectsList, setVideoProjectsList] = useState([]);
  const [isEditingVideo, setIsEditingVideo] = useState(false);
  const [selectedVideoForEdit, setSelectedVideoForEdit] = useState(null);
  const [showVideoProvidersModal, setShowVideoProvidersModal] = useState(false);
  const [runwayKeyInput, setRunwayKeyInput] = useState('');
  const [klingKeyInput, setKlingKeyInput] = useState('');
  const [lumaKeyInput, setLumaKeyInput] = useState('');
  const [falVideoKeyInput, setFalVideoKeyInput] = useState('');
  const [savingVideoKeys, setSavingVideoKeys] = useState(false);

  // Professional Image Editor & Canvas Studio (Phase 8)
  const [imageProjectsList, setImageProjectsList] = useState([]);
  const [activeImageProject, setActiveImageProject] = useState(null);
  const [selectedLayerId, setSelectedLayerId] = useState(null);
  const [editorCanvasTool, setEditorCanvasTool] = useState('select'); // 'select' | 'magic_ai' | 'filters' | 'adjust' | 'text' | 'layers'
  const [canvasZoom, setCanvasZoom] = useState(1.0);
  const [isTransformingImageLayer, setIsTransformingImageLayer] = useState(false);
  const [isExportingImage, setIsExportingImage] = useState(false);
  const [imageAIPrompt, setImageAIPrompt] = useState('');
  const [imageAIFilter, setImageAIFilter] = useState('teal_orange');
  const [showImageExportModal, setShowImageExportModal] = useState(false);
  const [exportImageFormat, setExportImageFormat] = useState('PNG');
  const [exportedImageResult, setExportedImageResult] = useState(null);

  // Universal File Creator (Phase 9)
  const [creatorFilesList, setCreatorFilesList] = useState([]);
  const [creatorTemplatesList, setCreatorTemplatesList] = useState([]);
  const [activeCreatorFile, setActiveCreatorFile] = useState(null);
  const [creatorFilterType, setCreatorFilterType] = useState('all'); // 'all' | 'document' | 'presentation' | 'spreadsheet' | 'code'
  const [creatorSearchQuery, setCreatorSearchQuery] = useState('');
  const [creatorIsGenerating, setCreatorIsGenerating] = useState(false);
  const [creatorPrompt, setCreatorPrompt] = useState('');
  const [creatorPreferredProvider, setCreatorPreferredProvider] = useState('gemini'); // 'gemini' | 'groq'
  const [creatorSelectedTemplate, setCreatorSelectedTemplate] = useState('');
  const [creatorTargetType, setCreatorTargetType] = useState('document');
  const [creatorTargetFormat, setCreatorTargetFormat] = useState('pdf');
  const [creatorNewTitle, setCreatorNewTitle] = useState('');
  const [creatorActiveTab, setCreatorActiveTab] = useState('editor'); // 'editor' | 'preview'
  const [creatorIsExporting, setCreatorIsExporting] = useState(false);
  const [creatorExportFormat, setCreatorExportFormat] = useState('pdf');
  const [creatorExportResult, setCreatorExportResult] = useState(null);
  const [showCreatorExportModal, setShowCreatorExportModal] = useState(false);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [isSavingCreatorFile, setIsSavingCreatorFile] = useState(false);
  const [creatorSyncToDrive, setCreatorSyncToDrive] = useState(true);

  // Autonomous Agentic Workflows & Pipelines (Phase 10)
  const [workflowsList, setWorkflowsList] = useState([]);
  const [workflowPresetsList, setWorkflowPresetsList] = useState([]);
  const [activeWorkflow, setActiveWorkflow] = useState(null);
  const [workflowActiveRun, setWorkflowActiveRun] = useState(null);
  const [isTriggeringWorkflow, setIsTriggeringWorkflow] = useState(false);
  const [workflowFilterCategory, setWorkflowFilterCategory] = useState('all');
  const [workflowSearchQuery, setWorkflowSearchQuery] = useState('');
  const [showCreateWorkflowModal, setShowCreateWorkflowModal] = useState(false);
  const [newWorkflowName, setNewWorkflowName] = useState('');
  const [newWorkflowDesc, setNewWorkflowDesc] = useState('');
  const [newWorkflowCategory, setNewWorkflowCategory] = useState('Client Operations');
  const [newWorkflowTrigger, setNewWorkflowTrigger] = useState('manual');

  // Voice Input States
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  // Modals
  const [showMemoryModal, setShowMemoryModal] = useState(false);
  const [showProvidersModal, setShowProvidersModal] = useState(false);
  const [showToolsModal, setShowToolsModal] = useState(false);

  // Memory & Providers Data
  const [memories, setMemories] = useState([]);
  const [memorySearchQuery, setMemorySearchQuery] = useState('');
  const [newMemKey, setNewMemKey] = useState('');
  const [newMemVal, setNewMemVal] = useState('');
  const [newMemCat, setNewMemCat] = useState('personal_note');
  const [savingMem, setSavingMem] = useState(false);

  // Executive Personal Assistant Tasks & Briefing State
  const [tasksList, setTasksList] = useState([]);
  const [taskFilter, setTaskFilter] = useState('pending');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskCategory, setNewTaskCategory] = useState('task');
  const [newTaskPriority, setNewTaskPriority] = useState('normal');
  const [newTaskDueAt, setNewTaskDueAt] = useState('');
  const [creatingTask, setCreatingTask] = useState(false);
  const [briefingStats, setBriefingStats] = useState(null);

  const [providerStatus, setProviderStatus] = useState(null);
  const [groqKeyInput, setGroqKeyInput] = useState('');
  const [geminiKeyInput, setGeminiKeyInput] = useState('');
  const [savingKeys, setSavingKeys] = useState(false);
  const [toolsList, setToolsList] = useState([]);

  // Load initial data on mount
  useEffect(() => {
    loadConversations();
    loadProviderStatus();
    loadTools();
    loadLibraryFiles();
    loadStorageStatus();
    loadImageStudioHistory();
    loadVideoProjects();
    loadImageProjects();
    loadCreatorFiles();
    loadCreatorTemplates();
    loadWorkflows();
    loadWorkflowPresets();
    loadAssistantTasks();
    loadAssistantBriefing();
    fetchPersonalAIMemory().then(r => { if (r.success) setMemories(r.memories || []); }).catch(() => {});
  }, []);

  // Reload views on tab or filter change
  useEffect(() => {
    if (activeView === 'tasks') {
      loadAssistantTasks();
      loadAssistantBriefing();
      fetchPersonalAIMemory().then(r => { if (r.success) setMemories(r.memories || []); }).catch(() => {});
    } else if (activeView === 'files') {
      loadLibraryFiles();
    } else if (activeView === 'storage') {
      loadStorageStatus();
      loadStoredAssets();
    } else if (activeView === 'image_gen') {
      loadImageStudioHistory();
    } else if (activeView === 'video_gen') {
      loadVideoProjects();
    } else if (activeView === 'image_editor') {
      loadImageProjects();
    } else if (activeView === 'file_creator') {
      loadCreatorFiles();
      loadCreatorTemplates();
    } else if (activeView === 'automations') {
      loadWorkflows();
      loadWorkflowPresets();
    }
  }, [activeView, libraryFilter, librarySearch, selectedStorageFolder, storageSearch, creatorFilterType, workflowFilterCategory]);

  // Scroll to bottom on new chat messages
  useEffect(() => {
    if (activeView === 'chat') {
      chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, loadingReply, activeView]);

  // Helper for file type icons
  const getFileIcon = (fileType, filename = '') => {
    const ext = filename.split('.').pop().toLowerCase();
    if (fileType === 'image' || ['png', 'jpg', 'jpeg', 'webp', 'gif', 'bmp', 'svg'].includes(ext)) {
      return <ImageIcon className="w-4 h-4 text-pink-400 shrink-0" />;
    }
    if (fileType === 'video' || ['mp4', 'webm', 'mov', 'avi', 'mkv'].includes(ext)) {
      return <Film className="w-4 h-4 text-purple-400 shrink-0" />;
    }
    if (fileType === 'audio' || ['mp3', 'wav', 'm4a', 'ogg', 'aac'].includes(ext)) {
      return <Music className="w-4 h-4 text-cyan-400 shrink-0" />;
    }
    if (fileType === 'code' || ['py', 'js', 'jsx', 'ts', 'tsx', 'html', 'css', 'json', 'sql', 'php'].includes(ext)) {
      return <FileCode className="w-4 h-4 text-emerald-400 shrink-0" />;
    }
    if (fileType === 'spreadsheet' || ['xlsx', 'xls', 'csv'].includes(ext)) {
      return <FileText className="w-4 h-4 text-emerald-300 shrink-0" />;
    }
    if (fileType === 'archive' || ['zip', 'tar', 'gz', 'rar'].includes(ext)) {
      return <FolderOpen className="w-4 h-4 text-amber-400 shrink-0" />;
    }
    return <FileText className="w-4 h-4 text-blue-400 shrink-0" />;
  };

  const formatSize = (bytes) => {
    if (!bytes || bytes === 0) return '0 B';
    const kb = bytes / 1024;
    if (kb < 1024) return `${kb.toFixed(1)} KB`;
    const mb = kb / 1024;
    if (mb < 1024) return `${mb.toFixed(1)} MB`;
    return `${(mb / 1024).toFixed(2)} GB`;
  };

  // Conversations Management (Phase 1)
  const loadConversations = async () => {
    setLoadingConversations(true);
    try {
      const res = await fetchPersonalAIConversations();
      if (res.success && res.conversations) {
        setConversations(res.conversations);
        if (!activeConvId && res.conversations.length > 0) {
          selectConversation(res.conversations[0].id);
        }
      }
    } catch (e) {
      console.error("Could not load conversations:", e);
    } finally {
      setLoadingConversations(false);
    }
  };

  const selectConversation = async (convId) => {
    setActiveConvId(convId);
    setLoadingReply(true);
    try {
      const res = await fetchPersonalAIConversation(convId);
      if (res.success) {
        setMessages(res.messages || []);
        if (res.conversation?.active_brain) {
          setActiveBrain(res.conversation.active_brain);
        }
        if (res.conversation?.system_directive) {
          setDirectiveOverride(res.conversation.system_directive);
        }
      }
    } catch (e) {
      console.error("Failed to load conversation history:", e);
    } finally {
      setLoadingReply(false);
    }
  };

  const handleCreateNewConversation = async () => {
    try {
      const res = await createPersonalAIConversation({
        title: "New Workspace Chat",
        active_brain: activeBrain
      });
      if (res.success && res.conversation) {
        setConversations(prev => [
          {
            id: res.conversation.id,
            title: res.conversation.title,
            active_brain: res.conversation.active_brain,
            message_count: 0,
            last_message_snippet: "Empty chat",
            is_pinned: false
          },
          ...prev
        ]);
        setActiveConvId(res.conversation.id);
        setMessages([]);
        setPendingFiles([]);
        setDirectiveOverride('');
        setActiveView('chat');
      }
    } catch (e) {
      alert("Error starting new conversation: " + e.message);
    }
  };

  const handleDeleteConversation = async (convId, e) => {
    e.stopPropagation();
    if (!window.confirm("Delete this workspace conversation?")) return;
    try {
      await deletePersonalAIConversation(convId);
      setConversations(prev => prev.filter(c => c.id !== convId));
      if (activeConvId === convId) {
        setActiveConvId(null);
        setMessages([]);
      }
    } catch (err) {
      alert("Failed to delete: " + err.message);
    }
  };

  const handleTogglePin = async (convId, currentPinned, e) => {
    e.stopPropagation();
    try {
      await updatePersonalAIConversation(convId, { is_pinned: !currentPinned });
      setConversations(prev => prev.map(c => c.id === convId ? { ...c, is_pinned: !currentPinned } : c));
    } catch (err) {
      console.error(err);
    }
  };

  // Multimodal File Uploads (Phase 2)
  const handleFileUpload = async (files) => {
    if (!files || files.length === 0) return;
    setIsUploading(true);
    setUploadError('');
    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const res = await uploadPersonalAIFile(file, activeConvId);
        if (res.success && res.file) {
          setPendingFiles(prev => [...prev, res.file]);
          setLibraryFiles(prev => [res.file, ...prev.filter(f => f.id !== res.file.id)]);
        }
      }
    } catch (err) {
      setUploadError(err.message || 'File upload & analysis failed.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer?.files && e.dataTransfer.files.length > 0) {
      handleFileUpload(e.dataTransfer.files);
    }
  };

  const removePendingFile = (fileId) => {
    setPendingFiles(prev => prev.filter(f => f.id !== fileId));
  };

  // Library Management (Phase 2)
  const loadLibraryFiles = async () => {
    setLoadingLibrary(true);
    try {
      const res = await fetchPersonalAIFiles({
        file_type: libraryFilter !== 'all' ? libraryFilter : undefined,
        q: librarySearch.trim() || undefined
      });
      if (res.success) {
        setLibraryFiles(res.files || []);
      }
    } catch (err) {
      console.error("Failed to load library files:", err);
    } finally {
      setLoadingLibrary(false);
    }
  };

  const handleDeleteLibraryFile = async (fileId, filename, e) => {
    e?.stopPropagation();
    if (!window.confirm(`Delete asset '${filename}'?`)) return;
    try {
      await deletePersonalAIFile(fileId);
      setLibraryFiles(prev => prev.filter(f => f.id !== fileId));
      setPendingFiles(prev => prev.filter(f => f.id !== fileId));
      if (selectedFileModal?.id === fileId) {
        setSelectedFileModal(null);
      }
    } catch (err) {
      alert("Failed to delete file: " + err.message);
    }
  };

  const handleAttachAndChatWithFile = (file) => {
    if (!pendingFiles.some(f => f.id === file.id)) {
      setPendingFiles(prev => [...prev, file]);
    }
    setActiveView('chat');
  };

  // Storage & Google Drive Management (Phase 3)
  const loadStorageStatus = async () => {
    setLoadingStorage(true);
    try {
      const res = await fetchPersonalAIStorageStatus();
      if (res.success) {
        setStorageStatus(res);
        if (res.account_email) setDriveEmailInput(res.account_email);
        if (res.retention_policy) {
          setTempRetentionDays(res.retention_policy.temporary_files_days || 30);
          setRawRetentionDays(res.retention_policy.raw_recordings_days || 365);
        }
      }
    } catch (err) {
      console.error("Failed to load storage status:", err);
    } finally {
      setLoadingStorage(false);
    }
  };

  const loadStoredAssets = async () => {
    try {
      const res = await fetchPersonalAIStoredAssets({
        folder_name: selectedStorageFolder !== 'all' ? selectedStorageFolder : undefined,
        q: storageSearch.trim() || undefined
      });
      if (res.success) {
        setStoredAssets(res.assets || []);
      }
    } catch (err) {
      console.error("Failed to load stored assets:", err);
    }
  };

  // Google Drive Database Cloud Shield handlers
  const [dbSyncing, setDbSyncing] = useState(false);
  const [dbRestoring, setDbRestoring] = useState(false);
  const [dbSyncMessage, setDbSyncMessage] = useState('');

  const handleSyncDbToDrive = async () => {
    setDbSyncing(true);
    setDbSyncMessage('');
    try {
      const res = await syncGoogleDriveDatabase();
      setDbSyncMessage(res.message || 'Database snapshot successfully synced to Google Drive vault (HAR-PERSONAL-AI/Backups).');
      loadStorageStatus();
    } catch (err) {
      alert(err.message || 'Failed to sync database to Google Drive.');
    } finally {
      setDbSyncing(false);
    }
  };

  const handleRestoreDbFromDrive = async () => {
    setDbRestoring(true);
    setDbSyncMessage('');
    try {
      const res = await restoreGoogleDriveDatabase();
      setDbSyncMessage(res.message || 'Database rehydrated and reconciled from Google Drive cloud vault.');
      loadStorageStatus();
    } catch (err) {
      alert(err.message || 'Failed to restore database from Google Drive.');
    } finally {
      setDbRestoring(false);
    }
  };

  const handleInitFolders = async () => {
    try {
      const res = await initPersonalAIStorageFolders();
      if (res.success) {
        alert("Google Drive folder structure verified: HAR-PERSONAL-AI with 10 subdirectories.");
        loadStorageStatus();
      }
    } catch (err) {
      alert("Failed to initialize folders: " + err.message);
    }
  };

  const handleSaveDriveCredentials = async (e) => {
    e.preventDefault();
    setSavingDriveConfig(true);
    try {
      const payload = {
        account_email: driveEmailInput.trim(),
        client_id: driveClientIdInput.trim() || undefined,
        client_secret: driveClientSecretInput.trim() || undefined,
        access_token: driveAccessTokenInput.trim() || undefined
      };
      await connectPersonalAIStorageCredentials(payload);
      alert(`Storage settings updated for ${driveEmailInput}`);
      setShowDriveConfigModal(false);
      loadStorageStatus();
    } catch (err) {
      alert("Error saving credentials: " + err.message);
    } finally {
      setSavingDriveConfig(false);
    }
  };

  const handleRunCleanup = async () => {
    if (!window.confirm("Run automated retention cleanup on expired Temporary-Files?")) return;
    setCleaningTemp(true);
    try {
      const res = await cleanupPersonalAITemporaryFiles();
      if (res.success) {
        alert(`Cleanup completed: ${res.cleaned_files_count} expired files removed, freed ${res.freed_formatted}.`);
        loadStorageStatus();
        loadStoredAssets();
      }
    } catch (err) {
      alert("Cleanup failed: " + err.message);
    } finally {
      setCleaningTemp(false);
    }
  };

  const handleDeleteStoredAsset = async (assetId, filename, e) => {
    e?.stopPropagation();
    const confirmed = window.confirm(`Permanently delete '${filename}'? Click OK for permanent deletion, or Cancel to safely archive it.`);
    try {
      const res = await deletePersonalAIStoredAsset(assetId, confirmed);
      if (res.success) {
        alert(res.message);
        loadStorageStatus();
        loadStoredAssets();
      }
    } catch (err) {
      alert("Failed to delete asset: " + err.message);
    }
  };

  const handleSyncFileToDrive = async (fileId, targetFolder = null) => {
    setSyncingFileId(fileId);
    try {
      const res = await syncPersonalAIFileToDrive(fileId, targetFolder);
      if (res.success) {
        alert(`File synced to HAR-PERSONAL-AI/${res.asset.folder_name}!`);
        loadStorageStatus();
        loadStoredAssets();
      }
    } catch (err) {
      alert("Failed to sync file: " + err.message);
    } finally {
      setSyncingFileId(null);
    }
  };

  // Image Generation & Editing Handlers (Phase 4)
  const loadImageStudioHistory = async () => {
    try {
      const res = await fetchPersonalAIImageStudioHistory();
      if (res.success) {
        setImageStudioHistory(res.generations || []);
      }
    } catch (err) {
      console.error("Failed to load image studio history:", err);
    }
  };

  const handleEnhanceImagePrompt = async () => {
    if (!imagePrompt.trim()) return;
    setIsEnhancingPrompt(true);
    try {
      const res = await enhancePersonalAIImagePrompt({
        user_prompt: imagePrompt.trim(),
        style: imageStyle,
        aspect_ratio: imageAspectRatio,
        reference_file_ids: selectedReferenceFiles
      });
      if (res.enhanced_prompt) {
        setEnhancedImagePrompt(res.enhanced_prompt);
        if (res.negative_prompt) setNegativeImagePrompt(res.negative_prompt);
      }
    } catch (err) {
      alert("Prompt enhancement notice: " + err.message);
    } finally {
      setIsEnhancingPrompt(false);
    }
  };

  const handleGenerateImages = async (customPrompt = null) => {
    const promptToUse = (customPrompt || imagePrompt).trim();
    if (!promptToUse) return;
    setIsGeneratingImages(true);
    try {
      const res = await generatePersonalAIImages({
        user_prompt: promptToUse,
        enhanced_prompt: enhancedImagePrompt || undefined,
        negative_prompt: negativeImagePrompt || undefined,
        style: imageStyle,
        aspect_ratio: imageAspectRatio,
        num_variations: imageVariations,
        reference_file_ids: selectedReferenceFiles,
        preferred_provider: imageProvider
      });
      if (res.success && res.images) {
        setGeneratedImagesList(res.images);
        setActiveGenerationMeta(res);
        loadImageStudioHistory();
        loadStorageStatus();
      }
    } catch (err) {
      alert("Image generation notice: " + err.message);
    } finally {
      setIsGeneratingImages(false);
    }
  };

  const handleEditStudioImage = async (operation, params = {}) => {
    if (!selectedEditImage) return;
    setIsEditingImage(true);
    try {
      const res = await editPersonalAIImage({
        image_url: selectedEditImage,
        operation,
        parameters: params
      });
      if (res.success && res.result_image_url) {
        setSelectedEditImage(res.result_image_url);
        setGeneratedImagesList(prev => [res.result_image_url, ...prev]);
        loadImageStudioHistory();
        loadStorageStatus();
      }
    } catch (err) {
      alert("Image editing notice: " + err.message);
    } finally {
      setIsEditingImage(false);
    }
  };

  const handleSaveCreativeKeys = async (e) => {
    e.preventDefault();
    setSavingCreativeKeys(true);
    try {
      const payload = {};
      if (falKeyInput.trim()) payload.fal_api_key = falKeyInput.trim();
      if (replicateTokenInput.trim()) payload.replicate_api_token = replicateTokenInput.trim();
      if (stabilityKeyInput.trim()) payload.stability_api_key = stabilityKeyInput.trim();
      await configurePersonalAICreativeProviders(payload);
      alert("Creative generation providers configured successfully. Independent from Brain keys.");
      setShowCreativeProvidersModal(false);
    } catch (err) {
      alert("Error saving creative keys: " + err.message);
    } finally {
      setSavingCreativeKeys(false);
    }
  };

  // Video Generation & Editing Studio Handlers (Phase 5)
  const loadVideoProjects = async () => {
    try {
      const res = await fetchPersonalAIVideoProjects(20);
      if (res.success && res.projects) {
        setVideoProjectsList(res.projects);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handlePlanVideoScript = async () => {
    if (!videoPrompt.trim()) return;
    setIsPlanningScript(true);
    try {
      const res = await planPersonalAIVideoScript({
        user_prompt: videoPrompt.trim(),
        target_duration_seconds: videoDuration,
        style: videoStyle,
        aspect_ratio: videoAspectRatio
      });
      setVideoScript(res);
    } catch (err) {
      alert("Script planning notice: " + err.message);
    } finally {
      setIsPlanningScript(false);
    }
  };

  const handleGenerateVideo = async () => {
    if (!videoPrompt.trim()) return;
    setIsGeneratingVideo(true);
    try {
      const res = await generatePersonalAIVideo({
        user_prompt: videoPrompt.trim(),
        target_duration_seconds: videoDuration,
        aspect_ratio: videoAspectRatio,
        resolution: videoResolution,
        style: videoStyle,
        script_override: videoScript || undefined,
        preferred_provider: videoProvider
      });
      if (res.success) {
        setCurrentVideoProject(res);
        setSelectedVideoForEdit(res.final_video_url);
        loadVideoProjects();
        loadStorageStatus();
      }
    } catch (err) {
      alert("Video generation notice: " + err.message);
    } finally {
      setIsGeneratingVideo(false);
    }
  };

  const handleEditVideoAction = async (operation, params = {}) => {
    const sourceUrl = selectedVideoForEdit || (currentVideoProject && currentVideoProject.final_video_url);
    if (!sourceUrl) return;
    setIsEditingVideo(true);
    try {
      const res = await editPersonalAIVideo({
        source_video_url: sourceUrl,
        operation,
        parameters: params
      });
      if (res.success && res.result_video_url) {
        setSelectedVideoForEdit(res.result_video_url);
        if (currentVideoProject) {
          setCurrentVideoProject(prev => ({
            ...prev,
            final_video_url: res.result_video_url
          }));
        }
        loadVideoProjects();
        loadStorageStatus();
      }
    } catch (err) {
      alert("Video edit notice: " + err.message);
    } finally {
      setIsEditingVideo(false);
    }
  };

  const handleSaveVideoProviders = async (e) => {
    e.preventDefault();
    setSavingVideoKeys(true);
    try {
      const payload = {};
      if (runwayKeyInput.trim()) payload.runway_api_key = runwayKeyInput.trim();
      if (klingKeyInput.trim()) payload.kling_api_key = klingKeyInput.trim();
      if (lumaKeyInput.trim()) payload.luma_api_key = lumaKeyInput.trim();
      if (falVideoKeyInput.trim()) payload.fal_api_key = falVideoKeyInput.trim();
      await configurePersonalAIVideoProviders(payload);
      alert("Creative video generation providers saved successfully.");
      setShowVideoProvidersModal(false);
    } catch (err) {
      alert("Error saving video provider keys: " + err.message);
    } finally {
      setSavingVideoKeys(false);
    }
  };

  // =========================================================================
  // PHASE 8: PROFESSIONAL IMAGE STUDIO & CANVAS ENGINE
  // =========================================================================

  const loadImageProjects = async () => {
    try {
      const res = await fetchPersonalAIImageProjects(30, 0);
      if (res && res.projects) {
        setImageProjectsList(res.projects);
        if (!activeImageProject && res.projects.length > 0) {
          setActiveImageProject(res.projects[0]);
          if (res.projects[0].layers?.length > 0) {
            setSelectedLayerId(res.projects[0].layers[0].id);
          }
        }
      }
    } catch (err) {
      console.error("Failed to load image projects:", err);
    }
  };

  const handleSelectImageProject = async (projId) => {
    try {
      const proj = await fetchPersonalAIImageProject(projId);
      setActiveImageProject(proj);
      const layers = proj.layers || [];
      setSelectedLayerId(layers.length > 1 ? layers[1].id : (layers[0]?.id || null));
    } catch (err) {
      alert("Error loading image project: " + err.message);
    }
  };

  const handleCreateNewImageProject = async (aspect = '1:1', initialUrl = null) => {
    try {
      let w = 1080, h = 1080;
      if (aspect === '9:16') { w = 1080; h = 1920; }
      else if (aspect === '16:9') { w = 1920; h = 1080; }
      else if (aspect === '4:5') { w = 1080; h = 1350; }

      const res = await createPersonalAIImageProject({
        title: `Design ${new Date().toLocaleDateString()}`,
        width: w,
        height: h,
        aspect_ratio: aspect,
        background_color: '#0f172a',
        initial_image_url: initialUrl
      });
      setActiveImageProject(res);
      setSelectedLayerId(res.layers?.length > 1 ? res.layers[1].id : res.layers[0]?.id);
      loadImageProjects();
    } catch (err) {
      alert("Error creating image project: " + err.message);
    }
  };

  const handleSaveActiveImageProject = async () => {
    if (!activeImageProject) return;
    try {
      const res = await updatePersonalAIImageProject(activeImageProject.id, {
        title: activeImageProject.title,
        width: activeImageProject.width,
        height: activeImageProject.height,
        aspect_ratio: activeImageProject.aspect_ratio,
        background_color: activeImageProject.background_color,
        layers: activeImageProject.layers,
        settings: activeImageProject.settings
      });
      setActiveImageProject(res);
      setImageProjectsList(prev => prev.map(p => p.id === res.id ? res : p));
    } catch (err) {
      console.error("Error saving image project:", err);
    }
  };

  const handleAddImageLayer = (assetUrl, name = "Image Asset") => {
    if (!activeImageProject || !assetUrl) return;
    const layers = [...(activeImageProject.layers || [])];
    const newLayer = {
      id: `layer_${Math.random().toString(36).substring(2, 9)}`,
      name: name || `Layer ${layers.length + 1}`,
      type: "image",
      visible: true,
      locked: false,
      opacity: 1.0,
      blend_mode: "normal",
      src_url: assetUrl,
      x: 50,
      y: 50,
      width: Math.min(activeImageProject.width - 100, 800),
      height: Math.min(activeImageProject.height - 100, 800),
      rotation: 0,
      scale: 1.0,
      adjustments: {
        brightness: 1.0,
        contrast: 1.0,
        saturation: 1.0,
        blur: 0,
        sharpen: 0
      }
    };
    layers.push(newLayer);
    const updated = { ...activeImageProject, layers };
    setActiveImageProject(updated);
    setSelectedLayerId(newLayer.id);
    updatePersonalAIImageProject(activeImageProject.id, { layers });
  };

  const handleAddTextLayer = () => {
    if (!activeImageProject) return;
    const layers = [...(activeImageProject.layers || [])];
    const newLayer = {
      id: `layer_${Math.random().toString(36).substring(2, 9)}`,
      name: `Heading ${layers.length + 1}`,
      type: "text",
      visible: true,
      locked: false,
      opacity: 1.0,
      blend_mode: "normal",
      text_content: "HAR Web Solutions",
      font_size: 64,
      fill_color: "#38bdf8",
      x: 100,
      y: 100,
      width: 400,
      height: 100,
      rotation: 0,
      scale: 1.0
    };
    layers.push(newLayer);
    const updated = { ...activeImageProject, layers };
    setActiveImageProject(updated);
    setSelectedLayerId(newLayer.id);
    updatePersonalAIImageProject(activeImageProject.id, { layers });
  };

  const handleDeleteSelectedLayer = () => {
    if (!activeImageProject || !selectedLayerId) return;
    const layers = activeImageProject.layers.filter(l => l.id !== selectedLayerId);
    const updated = { ...activeImageProject, layers };
    setActiveImageProject(updated);
    setSelectedLayerId(layers.length > 0 ? layers[layers.length - 1].id : null);
    updatePersonalAIImageProject(activeImageProject.id, { layers });
  };

  const handleUpdateLayerProperty = (layerId, prop, val) => {
    if (!activeImageProject || !layerId) return;
    const layers = activeImageProject.layers.map(l => l.id === layerId ? { ...l, [prop]: val } : l);
    setActiveImageProject({ ...activeImageProject, layers });
  };

  const handleUpdateLayerAdjustment = (layerId, adjKey, val) => {
    if (!activeImageProject || !layerId) return;
    const layers = activeImageProject.layers.map(l => {
      if (l.id === layerId) {
        return {
          ...l,
          adjustments: { ...(l.adjustments || {}), [adjKey]: val }
        };
      }
      return l;
    });
    setActiveImageProject({ ...activeImageProject, layers });
  };

  const handleReorderLayer = (layerId, direction) => {
    if (!activeImageProject || !layerId) return;
    const layers = [...activeImageProject.layers];
    const idx = layers.findIndex(l => l.id === layerId);
    if (idx === -1) return;
    if (direction === 'up' && idx < layers.length - 1) {
      const temp = layers[idx];
      layers[idx] = layers[idx + 1];
      layers[idx + 1] = temp;
    } else if (direction === 'down' && idx > 0) {
      const temp = layers[idx];
      layers[idx] = layers[idx - 1];
      layers[idx - 1] = temp;
    }
    const updated = { ...activeImageProject, layers };
    setActiveImageProject(updated);
    updatePersonalAIImageProject(activeImageProject.id, { layers });
  };

  const handleExecuteAITransform = async (transformType, options = {}) => {
    if (!activeImageProject || !selectedLayerId || isTransformingImageLayer) return;
    setIsTransformingImageLayer(true);
    try {
      const payload = {
        project_id: activeImageProject.id,
        layer_id: selectedLayerId,
        transform_type: transformType,
        prompt: imageAIPrompt || undefined,
        filter_name: imageAIFilter || undefined,
        scale_factor: options.scale_factor || 2.0,
        options: options
      };
      const res = await transformPersonalAIImageLayer(payload);
      if (res && res.project) {
        setActiveImageProject(res.project);
        setImageProjectsList(prev => prev.map(p => p.id === res.project.id ? res.project : p));
      }
      setImageAIPrompt('');
    } catch (err) {
      alert("AI Transformation error: " + (err.response?.data?.detail || err.message));
    } finally {
      setIsTransformingImageLayer(false);
    }
  };

  const handleExportImageComposite = async () => {
    if (!activeImageProject || isExportingImage) return;
    setIsExportingImage(true);
    try {
      const res = await exportPersonalAIImageProject({
        project_id: activeImageProject.id,
        format: exportImageFormat,
        quality: 95
      });
      setExportedImageResult(res);
      setShowImageExportModal(true);
    } catch (err) {
      alert("Export error: " + (err.response?.data?.detail || err.message));
    } finally {
      setIsExportingImage(false);
    }
  };

  // =========================================================================
  // PHASE 9: UNIVERSAL FILE CREATOR HANDLERS
  // =========================================================================

  const loadCreatorFiles = async (type = null) => {
    try {
      const filter = type || (creatorFilterType !== 'all' ? creatorFilterType : undefined);
      const res = await fetchPersonalAICreatorFiles({ file_type: filter, limit: 50 });
      if (res && res.success) {
        const files = Array.isArray(res.files) ? res.files : [];
        setCreatorFilesList(files);
        if (!activeCreatorFile && files.length > 0) {
          handleSelectCreatorFile(files[0].id);
        }
      } else {
        setCreatorFilesList([]);
      }
    } catch (err) {
      console.warn("Could not load creator files:", err);
      setCreatorFilesList([]);
    }
  };

  const loadCreatorTemplates = async () => {
    try {
      const res = await fetchPersonalAICreatorTemplates();
      if (res && res.success) {
        setCreatorTemplatesList(Array.isArray(res.templates) ? res.templates : []);
      } else {
        setCreatorTemplatesList([]);
      }
    } catch (err) {
      console.warn("Could not load creator templates:", err);
      setCreatorTemplatesList([]);
    }
  };

  const handleSelectCreatorFile = async (fileId) => {
    try {
      const res = await fetchPersonalAICreatorFile(fileId);
      if (res.success) {
        setActiveCreatorFile(res.file);
        setCreatorExportFormat(res.file.format || 'pdf');
        setActiveSlideIndex(0);
      }
    } catch (err) {
      alert("Error loading file: " + (err.response?.data?.detail || err.message));
    }
  };

  const handleCreateNewCreatorFile = async (fileType = 'document', format = 'pdf') => {
    try {
      const res = await generatePersonalAICreatorFile({
        title: `Untitled ${fileType.charAt(0).toUpperCase() + fileType.slice(1)}`,
        file_type: fileType,
        format: format,
        category: 'Draft',
        initial_content: fileType === 'code' ? '# Python Script\nimport sys\n\ndef main():\n    print("Hello from HAR Web Solutions")\n\nif __name__ == "__main__":\n    main()\n' : ''
      });
      if (res.success) {
        setActiveCreatorFile(res.file);
        setCreatorExportFormat(res.file.format || 'pdf');
        await loadCreatorFiles();
      }
    } catch (err) {
      alert("Error creating file: " + (err.response?.data?.detail || err.message));
    }
  };

  const handleGenerateWithAIBrain = async () => {
    if (!creatorPrompt.trim() && !creatorSelectedTemplate) {
      alert("Please enter an instruction or select a template for the AI Brain.");
      return;
    }
    setCreatorIsGenerating(true);
    try {
      const res = await generatePersonalAICreatorFile({
        prompt: creatorPrompt,
        file_type: creatorTargetType,
        format: creatorTargetFormat,
        title: creatorNewTitle.trim() || undefined,
        template_id: creatorSelectedTemplate || undefined,
        preferred_provider: creatorPreferredProvider
      });
      if (res.success) {
        setActiveCreatorFile(res.file);
        setCreatorExportFormat(res.file.format || 'pdf');
        setCreatorPrompt('');
        setCreatorNewTitle('');
        setCreatorSelectedTemplate('');
        await loadCreatorFiles();
      }
    } catch (err) {
      alert("AI Generation Error: " + (err.response?.data?.detail || err.message));
    } finally {
      setCreatorIsGenerating(false);
    }
  };

  const handleApplyCreatorTemplate = (tpl) => {
    setCreatorSelectedTemplate(tpl.id);
    setCreatorTargetType(tpl.file_type);
    setCreatorTargetFormat(tpl.format);
    setCreatorNewTitle(tpl.title);
    setCreatorPrompt(tpl.prompt);
  };

  const handleSaveCreatorFile = async () => {
    if (!activeCreatorFile) return;
    setIsSavingCreatorFile(true);
    try {
      const res = await updatePersonalAICreatorFile(activeCreatorFile.id, {
        title: activeCreatorFile.title,
        category: activeCreatorFile.category,
        content: activeCreatorFile.content,
        metadata: activeCreatorFile.metadata,
        format: activeCreatorFile.format
      });
      if (res.success) {
        setActiveCreatorFile(res.file);
        await loadCreatorFiles();
      }
    } catch (err) {
      alert("Error saving file: " + (err.response?.data?.detail || err.message));
    } finally {
      setIsSavingCreatorFile(false);
    }
  };

  const handleDeleteCreatorFile = async (fileId, e) => {
    if (e) e.stopPropagation();
    if (!confirm("Are you sure you want to delete this file?")) return;
    try {
      await deletePersonalAICreatorFile(fileId);
      if (activeCreatorFile?.id === fileId) {
        setActiveCreatorFile(null);
      }
      await loadCreatorFiles();
    } catch (err) {
      alert("Error deleting file: " + (err.response?.data?.detail || err.message));
    }
  };

  const handleExportCreatorFile = async () => {
    if (!activeCreatorFile || creatorIsExporting) return;
    setCreatorIsExporting(true);
    try {
      const res = await exportPersonalAICreatorFile(activeCreatorFile.id, {
        format: creatorExportFormat,
        sync_to_drive: creatorSyncToDrive
      });
      setCreatorExportResult(res);
      setShowCreatorExportModal(true);
      if (res.exported_url) {
        setActiveCreatorFile(prev => ({ ...prev, exported_url: res.exported_url, export_format: res.export_format }));
      }
    } catch (err) {
      alert("Export error: " + (err.response?.data?.detail || err.message));
    } finally {
      setCreatorIsExporting(false);
    }
  };

  const handleAddSlide = () => {
    if (!activeCreatorFile) return;
    const slides = activeCreatorFile.metadata?.slides || [];
    const newSlide = {
      slide_number: slides.length + 1,
      title: "New Strategic Slide",
      subtitle: "Key Highlights & Deliverables",
      bullets: ["Core architecture deliverable", "Enterprise workflow milestone", "Actionable ROI impact"],
      key_metric: "100%",
      speaker_notes: "Speaker talking points for Hafiz Ahmad Raza."
    };
    const updatedMeta = { ...activeCreatorFile.metadata, slides: [...slides, newSlide] };
    setActiveCreatorFile({ ...activeCreatorFile, metadata: updatedMeta });
    setActiveSlideIndex(slides.length);
  };

  const handleDeleteSlide = (idx) => {
    if (!activeCreatorFile) return;
    const slides = [...(activeCreatorFile.metadata?.slides || [])];
    if (slides.length <= 1) {
      alert("Presentation must have at least one slide.");
      return;
    }
    slides.splice(idx, 1);
    slides.forEach((s, i) => { s.slide_number = i + 1; });
    const updatedMeta = { ...activeCreatorFile.metadata, slides };
    setActiveCreatorFile({ ...activeCreatorFile, metadata: updatedMeta });
    setActiveSlideIndex(Math.max(0, idx - 1));
  };

  const handleUpdateSlideField = (idx, field, value) => {
    if (!activeCreatorFile) return;
    const slides = [...(activeCreatorFile.metadata?.slides || [])];
    if (!slides[idx]) return;
    slides[idx] = { ...slides[idx], [field]: value };
    const updatedMeta = { ...activeCreatorFile.metadata, slides };
    setActiveCreatorFile({ ...activeCreatorFile, metadata: updatedMeta });
  };

  const handleAddSpreadsheetRow = () => {
    if (!activeCreatorFile) return;
    const rows = [...(activeCreatorFile.metadata?.rows || [])];
    const headers = activeCreatorFile.metadata?.headers || ["Item", "Value", "Notes"];
    const newRow = headers.map((_, i) => i === 0 ? `New Item ${rows.length + 1}` : 0);
    const updatedMeta = { ...activeCreatorFile.metadata, rows: [...rows, newRow] };
    setActiveCreatorFile({ ...activeCreatorFile, metadata: updatedMeta });
  };

  const handleAddSpreadsheetColumn = () => {
    if (!activeCreatorFile) return;
    const colName = prompt("Enter new column name:")?.trim();
    if (!colName) return;
    const headers = [...(activeCreatorFile.metadata?.headers || ["Item", "Value"]), colName];
    const rows = (activeCreatorFile.metadata?.rows || []).map(r => [...r, 0]);
    const updatedMeta = { ...activeCreatorFile.metadata, headers, rows };
    setActiveCreatorFile({ ...activeCreatorFile, metadata: updatedMeta });
  };

  const handleUpdateSpreadsheetCell = (rowIndex, colIndex, val) => {
    if (!activeCreatorFile) return;
    const rows = [...(activeCreatorFile.metadata?.rows || [])];
    if (!rows[rowIndex]) return;
    const newRow = [...rows[rowIndex]];
    // Auto-parse number if numeric
    const parsed = !isNaN(Number(val)) && val.trim() !== '' ? Number(val) : val;
    newRow[colIndex] = parsed;
    rows[rowIndex] = newRow;
    const updatedMeta = { ...activeCreatorFile.metadata, rows };
    setActiveCreatorFile({ ...activeCreatorFile, metadata: updatedMeta });
  };

  // =========================================================================
  // PHASE 10: AUTONOMOUS WORKFLOWS & AUTOMATIONS HANDLERS
  // =========================================================================

  const loadWorkflows = async (cat = null) => {
    try {
      const filter = cat || (workflowFilterCategory !== 'all' ? workflowFilterCategory : undefined);
      const res = await fetchPersonalAIWorkflows({ category: filter });
      if (res && res.success) {
        const wfs = Array.isArray(res.workflows) ? res.workflows : [];
        setWorkflowsList(wfs);
        if (!activeWorkflow && wfs.length > 0) {
          handleSelectWorkflow(wfs[0].id);
        }
      } else {
        setWorkflowsList([]);
      }
    } catch (err) {
      console.warn("Could not load workflows:", err);
      setWorkflowsList([]);
    }
  };

  const loadWorkflowPresets = async () => {
    try {
      const res = await fetchPersonalAIWorkflowPresets();
      if (res && res.success) {
        setWorkflowPresetsList(Array.isArray(res.presets) ? res.presets : []);
      } else {
        setWorkflowPresetsList([]);
      }
    } catch (err) {
      console.warn("Could not load workflow presets:", err);
      setWorkflowPresetsList([]);
    }
  };

  const handleSelectWorkflow = async (workflowId) => {
    try {
      const res = await fetchPersonalAIWorkflow(workflowId);
      if (res.success) {
        setActiveWorkflow(res.workflow);
        if (res.workflow.recent_runs && res.workflow.recent_runs.length > 0) {
          const latestRun = await fetchPersonalAIWorkflowRun(res.workflow.recent_runs[0].id);
          if (latestRun.success) setWorkflowActiveRun(latestRun.run);
        } else {
          setWorkflowActiveRun(null);
        }
      }
    } catch (err) {
      console.warn("Error selecting workflow:", err);
    }
  };

  const handleTriggerWorkflow = async (workflowId) => {
    const targetId = workflowId || activeWorkflow?.id;
    if (!targetId || isTriggeringWorkflow) return;
    setIsTriggeringWorkflow(true);
    try {
      const res = await triggerPersonalAIWorkflowRun(targetId);
      if (res.success) {
        setWorkflowActiveRun(res.run);
        await loadWorkflows();
        if (activeWorkflow?.id === targetId) {
          await handleSelectWorkflow(targetId);
        }
      }
    } catch (err) {
      alert("Workflow Execution Error: " + (err.response?.data?.detail || err.message));
    } finally {
      setIsTriggeringWorkflow(false);
    }
  };

  const handleCreateCustomWorkflow = async () => {
    if (!newWorkflowName.trim()) {
      alert("Please provide a workflow name.");
      return;
    }
    try {
      const res = await createPersonalAIWorkflow({
        name: newWorkflowName.trim(),
        description: newWorkflowDesc.trim() || undefined,
        category: newWorkflowCategory,
        trigger_type: newWorkflowTrigger,
        steps: [
          {
            id: "step_1",
            name: "Formulate Strategy & Objectives",
            action_type: "brain_reasoning",
            prompt: "Plan execution parameters and review deliverables."
          },
          {
            id: "step_2",
            name: "Generate Executive Report Dossier",
            action_type: "file_creator_doc",
            format: "pdf",
            title: newWorkflowName.trim() + " Brief",
            prompt: "Create an executive dossier with key action items and recommendations."
          },
          {
            id: "step_3",
            name: "Archive to Google Drive Documents",
            action_type: "storage_sync",
            folder: "Documents",
            prompt: "Synchronize generated assets to Google Drive."
          }
        ]
      });
      if (res.success) {
        setShowCreateWorkflowModal(false);
        setNewWorkflowName('');
        setNewWorkflowDesc('');
        await loadWorkflows();
        handleSelectWorkflow(res.workflow.id);
      }
    } catch (err) {
      alert("Error creating workflow: " + (err.response?.data?.detail || err.message));
    }
  };

  const handleApplyWorkflowPreset = async (preset) => {
    try {
      const res = await createPersonalAIWorkflow({
        name: `${preset.name} (Copy)`,
        description: preset.description,
        category: preset.category,
        trigger_type: preset.trigger_type,
        cron_schedule: preset.cron_schedule,
        steps: preset.steps
      });
      if (res.success) {
        await loadWorkflows();
        handleSelectWorkflow(res.workflow.id);
      }
    } catch (err) {
      alert("Error cloning preset: " + (err.response?.data?.detail || err.message));
    }
  };

  const handleToggleWorkflowActive = async (workflowId, currentActive, e) => {
    if (e) e.stopPropagation();
    try {
      await updatePersonalAIWorkflow(workflowId, { is_active: !currentActive });
      await loadWorkflows();
      if (activeWorkflow?.id === workflowId) {
        setActiveWorkflow(prev => ({ ...prev, is_active: !currentActive }));
      }
    } catch (err) {
      alert("Error updating workflow: " + (err.response?.data?.detail || err.message));
    }
  };

  const handleDeleteWorkflow = async (workflowId, e) => {
    if (e) e.stopPropagation();
    if (!confirm("Are you sure you want to delete this workflow?")) return;
    try {
      await deletePersonalAIWorkflow(workflowId);
      if (activeWorkflow?.id === workflowId) {
        setActiveWorkflow(null);
        setWorkflowActiveRun(null);
      }
      await loadWorkflows();
    } catch (err) {
      alert("Error deleting workflow: " + (err.response?.data?.detail || err.message));
    }
  };

  // Send message to Brain with Multimodal context
  const handleSendMessage = async (textToSend = null) => {
    const msg = (textToSend || input).trim();
    if (!msg && pendingFiles.length === 0) return;
    if (loadingReply) return;

    const fileIds = pendingFiles.map(f => f.id);
    const attachedSnapshot = [...pendingFiles];

    // Optimistic user entry
    const userEntry = {
      role: 'user',
      content: msg || (pendingFiles.length > 0 ? `Analyze attached asset(s): ${pendingFiles.map(f => f.filename).join(', ')}` : ''),
      attached_files: attachedSnapshot,
      created_at: new Date().toISOString()
    };

    setMessages(prev => [...prev, userEntry]);
    if (!textToSend) setInput('');
    setPendingFiles([]);
    setLoadingReply(true);

    try {
      const res = await sendPersonalAIChat({
        message: msg || `Analyze the attached file(s) and provide comprehensive insights.`,
        conversation_id: activeConvId || undefined,
        preferred_brain: activeBrain,
        conversation_directive: directiveOverride || undefined,
        synthesize_voice: autoVoiceReply,
        file_ids: fileIds.length > 0 ? fileIds : undefined
      });

      if (res.conversation_id && res.conversation_id !== activeConvId) {
        setActiveConvId(res.conversation_id);
      }

      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content: res.reply,
          provider_used: res.provider_used,
          model_name: res.model_name,
          fallback_used: res.fallback_used,
          actions_taken: res.actions_taken || [],
          audio_url: res.audio_base64 || null,
          created_at: new Date().toISOString()
        }
      ]);

      if (Array.isArray(res.actions_taken) && res.actions_taken.length > 0) {
        loadAssistantTasks();
        loadAssistantBriefing();
        fetchPersonalAIMemory().then(r => { if (r.success) setMemories(r.memories || []); }).catch(() => {});
      }

      if (res.audio_base64 && autoVoiceReply) {
        const audio = new Audio(res.audio_base64);
        audio.play().catch(e => console.warn("Audio autoplay notice:", e));
      }

      loadConversations();
    } catch (e) {
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content: `Personal AI Brain Notice: ${e.message}`,
          provider_used: 'System Alert',
          created_at: new Date().toISOString()
        }
      ]);
    } finally {
      setLoadingReply(false);
    }
  };

  // Voice recording
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunksRef.current = [];
      const recorder = new MediaRecorder(stream);
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };
      recorder.onstop = async () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        stream.getTracks().forEach(t => t.stop());
        setIsRecording(false);
        try {
          const res = await transcribePersonalAIVoice(blob);
          if (res.success && res.transcript) {
            setInput(prev => (prev ? prev + ' ' : '') + res.transcript);
          }
        } catch (err) {
          alert("Transcription notice: " + err.message);
        }
      };
      recorder.start();
      mediaRecorderRef.current = recorder;
      setIsRecording(true);
    } catch (err) {
      alert("Microphone permission required for voice input: " + err.message);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
    }
  };

  // Memory & Providers Modals
  const openMemoryModal = async () => {
    setShowMemoryModal(true);
    try {
      const res = await fetchPersonalAIMemory();
      if (res.success) setMemories(res.memories || []);
    } catch (e) {
      console.error(e);
    }
  };

  const handleSaveMemory = async (e) => {
    e.preventDefault();
    if (!newMemKey.trim() || !newMemVal.trim()) return;
    setSavingMem(true);
    try {
      await savePersonalAIMemory({
        key: newMemKey.trim(),
        value: newMemVal.trim(),
        category: newMemCat
      });
      setNewMemKey('');
      setNewMemVal('');
      const res = await fetchPersonalAIMemory();
      if (res.success) setMemories(res.memories || []);
    } catch (e) {
      alert("Error saving memory: " + e.message);
    } finally {
      setSavingMem(false);
    }
  };

  const handleDeleteMemory = async (key) => {
    try {
      await deletePersonalAIMemory(key);
      setMemories(prev => prev.filter(m => m.key !== key));
    } catch (e) {
      alert("Error deleting memory: " + e.message);
    }
  };

  const loadAssistantTasks = async () => {
    try {
      const res = await fetchPersonalAITasks('all');
      if (res.success) setTasksList(res.tasks || []);
    } catch (e) {
      console.error(e);
    }
  };

  const loadAssistantBriefing = async () => {
    try {
      const res = await fetchPersonalAssistantBriefing();
      if (res.success) setBriefingStats(res);
    } catch (e) {
      console.error(e);
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim() || creatingTask) return;
    setCreatingTask(true);
    try {
      const res = await createPersonalAITask({
        title: newTaskTitle.trim(),
        category: newTaskCategory,
        priority: newTaskPriority,
        due_at: newTaskDueAt.trim() || undefined
      });
      if (res.success && res.task) {
        setTasksList(prev => [res.task, ...prev]);
        setNewTaskTitle('');
        setNewTaskDueAt('');
        loadAssistantBriefing();
      }
    } catch (err) {
      alert('Failed to create task: ' + err.message);
    } finally {
      setCreatingTask(false);
    }
  };

  const handleToggleTaskStatus = async (task) => {
    const nextStatus = task.status === 'completed' ? 'pending' : 'completed';
    try {
      const res = await updatePersonalAITask(task.id, { status: nextStatus });
      if (res.success && res.task) {
        setTasksList(prev => prev.map(t => (t.id === task.id ? res.task : t)));
        loadAssistantBriefing();
      }
    } catch (err) {
      alert('Failed to update task: ' + err.message);
    }
  };

  const handleDeleteTask = async (taskId) => {
    try {
      await deletePersonalAITask(taskId);
      setTasksList(prev => prev.filter(t => t.id !== taskId));
      loadAssistantBriefing();
    } catch (err) {
      alert('Failed to delete task: ' + err.message);
    }
  };

  const loadProviderStatus = async () => {
    try {
      const res = await fetchPersonalAIProvidersStatus();
      if (res.success) setProviderStatus(res);
    } catch (e) {
      console.error(e);
    }
  };

  const handleSaveBrainKeys = async (e) => {
    e.preventDefault();
    setSavingKeys(true);
    try {
      const payload = {};
      if (groqKeyInput.trim()) payload.groq_api_key = groqKeyInput.trim();
      if (geminiKeyInput.trim()) payload.gemini_api_key = geminiKeyInput.trim();
      await updatePersonalAIBrainKeys(payload);
      setGroqKeyInput('');
      setGeminiKeyInput('');
      await loadProviderStatus();
      alert("Brain provider keys updated successfully.");
    } catch (e) {
      alert("Error updating keys: " + e.message);
    } finally {
      setSavingKeys(false);
    }
  };

  const loadTools = async () => {
    try {
      const res = await fetchPersonalAITools();
      if (res.success) setToolsList(res.tools || []);
    } catch (e) {
      console.error(e);
    }
  };

  const copyToClipboard = (text, idx) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const filteredConversations = conversations.filter(c => 
    c.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div 
      className={`flex ${isStandalonePage ? 'h-full' : 'h-[calc(100vh-4rem)]'} bg-slate-950 text-slate-100 overflow-hidden relative`}
      onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
      onDragLeave={(e) => { e.preventDefault(); setIsDragging(false); }}
      onDrop={handleFileDrop}
    >

      {/* DRAG AND DROP FULLSCREEN OVERLAY */}
      {isDragging && (
        <div className="absolute inset-0 z-50 bg-amber-500/10 backdrop-blur-md border-4 border-dashed border-amber-400 flex flex-col items-center justify-center pointer-events-none space-y-3">
          <div className="w-16 h-16 rounded-3xl bg-amber-500 text-slate-950 flex items-center justify-center shadow-2xl animate-bounce">
            <UploadCloud className="w-8 h-8" />
          </div>
          <p className="text-base font-black text-white uppercase tracking-wider">
            Drop Asset to Ingest into Personal AI Brain
          </p>
          <p className="text-xs text-amber-300 font-medium">
            Supports Images, Videos, Audio, PDFs, Documents, Spreadsheets, Code & ZIP Archives
          </p>
        </div>
      )}

      {/* HIDDEN FILE INPUT PICKER */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={(e) => {
          if (e.target.files) handleFileUpload(e.target.files);
          e.target.value = null;
        }}
        multiple
        className="hidden"
      />

      {/* ============================================================== */}
      {/* LEFT SIDEBAR: Conversations & Studio Modules */}
      {/* ============================================================== */}
      <aside className={`
        fixed inset-y-0 left-0 z-40 w-72 bg-slate-900 border-r border-slate-800 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        {/* Sidebar Header */}
        <div className="p-3.5 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-xl bg-gradient-to-tr from-amber-400 to-orange-500 flex items-center justify-center text-slate-950 font-black text-xs shadow-md shadow-orange-500/20">
              HAR
            </div>
            <div>
              <h2 className="text-xs font-black text-white tracking-wide uppercase">Personal Studio</h2>
              <span className="text-[9px] font-mono text-amber-400 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                Admin Workspace
              </span>
            </div>
          </div>
          <button 
            onClick={() => setIsSidebarOpen(false)}
            className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white lg:hidden cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 9-Way View Switcher */}
        <div className="p-2 border-b border-slate-800 bg-slate-900/50 grid grid-cols-3 sm:grid-cols-5 md:grid-cols-9 gap-1">
          <button
            onClick={() => setActiveView('chat')}
            className={`py-1.5 px-1 rounded-xl text-[10px] font-bold flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer ${
              activeView === 'chat'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
            title="Personal AI Assistant Chat"
          >
            <Bot className="w-3.5 h-3.5" />
            <span>Chat</span>
          </button>
          <button
            onClick={() => setActiveView('tasks')}
            className={`py-1.5 px-1 rounded-xl text-[10px] font-bold flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer relative ${
              activeView === 'tasks'
                ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
            title="Assistant Tasks, Reminders & Shared Info"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Tasks</span>
            {tasksList.filter(t => t.status !== 'completed').length > 0 && (
              <span className="absolute -top-1 -right-0.5 px-1 rounded-full bg-rose-500 text-white text-[8px] font-black leading-tight">
                {tasksList.filter(t => t.status !== 'completed').length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveView('files')}
            className={`py-1.5 px-1 rounded-xl text-[10px] font-bold flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer ${
              activeView === 'files'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
            title="Multimodal Analysis"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Files</span>
          </button>
          <button
            onClick={() => setActiveView('storage')}
            className={`py-1.5 px-1 rounded-xl text-[10px] font-bold flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer ${
              activeView === 'storage'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
            title="Google Drive Storage"
          >
            <Database className="w-3.5 h-3.5" />
            <span>Drive</span>
          </button>
          <button
            onClick={() => setActiveView('image_gen')}
            className={`py-1.5 px-1 rounded-xl text-[10px] font-bold flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer ${
              activeView === 'image_gen'
                ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 shadow-md shadow-orange-500/20 font-black'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
            title="Image Generation Studio"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Images</span>
          </button>
          <button
            onClick={() => setActiveView('video_gen')}
            className={`py-1.5 px-1 rounded-xl text-[10px] font-bold flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer ${
              activeView === 'video_gen'
                ? 'bg-gradient-to-r from-purple-500 to-indigo-600 text-white shadow-md shadow-purple-500/20 font-black'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
            title="Video Generation Studio"
          >
            <Film className="w-3.5 h-3.5 text-purple-400" />
            <span>Cinema</span>
          </button>
          <button
            onClick={() => setActiveView('image_editor')}
            className={`py-1.5 px-1 rounded-xl text-[10px] font-bold flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer ${
              activeView === 'image_editor'
                ? 'bg-gradient-to-r from-pink-500 to-rose-600 text-white shadow-md shadow-pink-500/20 font-black'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
            title="Image Editor & Canvas Studio (Phase 8)"
          >
            <Edit3 className="w-3.5 h-3.5 text-pink-400" />
            <span>Canvas</span>
          </button>
          <button
            onClick={() => setActiveView('file_creator')}
            className={`py-1.5 px-1 rounded-xl text-[10px] font-bold flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer ${
              activeView === 'file_creator'
                ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-md shadow-blue-500/20 font-black'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
            title="Universal File Creator (Phase 9: Docs, Slides, Sheets, Code)"
          >
            <FolderGit2 className="w-3.5 h-3.5 text-blue-400" />
            <span>Creator</span>
          </button>
          <button
            onClick={() => setActiveView('automations')}
            className={`py-1.5 px-1 rounded-xl text-[10px] font-bold flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer ${
              activeView === 'automations'
                ? 'bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 shadow-md shadow-yellow-500/20 font-black'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
            title="Autonomous Workflows & Automations (Phase 10)"
          >
            <BrainCircuit className="w-3.5 h-3.5 text-amber-400" />
            <span>Automate</span>
          </button>
        </div>

        {/* New Chat Button */}
        <div className="p-3 border-b border-slate-800">
          <button
            onClick={handleCreateNewConversation}
            className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-orange-500/20 cursor-pointer transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>New Chat Session</span>
          </button>
        </div>

        {/* Conversations Search */}
        <div className="px-3 pt-2 pb-1">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search chat history..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-8 pr-2.5 py-1 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>

        {/* Conversations List */}
        <div className="flex-1 overflow-y-auto px-2 py-1 space-y-1">
          {loadingConversations ? (
            <div className="text-center py-6 text-slate-500 text-xs">Loading sessions...</div>
          ) : filteredConversations.length === 0 ? (
            <div className="text-center py-6 text-slate-500 text-xs">No conversations yet</div>
          ) : (
            filteredConversations.map(c => {
              const isActive = c.id === activeConvId;
              return (
                <div
                  key={c.id}
                  onClick={() => {
                    selectConversation(c.id);
                    setActiveView('chat');
                    setIsSidebarOpen(false);
                  }}
                  className={`group relative flex items-center gap-2 p-2 rounded-xl text-xs cursor-pointer transition-all ${
                    isActive 
                      ? 'bg-amber-500/15 text-amber-300 font-semibold border border-amber-500/30' 
                      : 'hover:bg-slate-800 text-slate-300'
                  }`}
                >
                  <MessageSquare className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-amber-400' : 'text-slate-500'}`} />
                  <div className="flex-1 min-w-0 pr-6">
                    <p className="truncate text-[11.5px] leading-tight">{c.title}</p>
                    <span className="text-[9.5px] text-slate-400 font-mono">
                      {c.message_count || 0} messages • {c.active_brain || 'auto'}
                    </span>
                  </div>

                  {/* Actions on hover */}
                  <div className="absolute right-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => handleTogglePin(c.id, c.is_pinned, e)}
                      className={`p-1 rounded hover:bg-slate-700 text-slate-400 hover:text-amber-400 ${c.is_pinned ? 'opacity-100 text-amber-400' : ''}`}
                      title={c.is_pinned ? "Unpin chat" : "Pin chat"}
                    >
                      <Pin className="w-3 h-3" />
                    </button>
                    <button
                      onClick={(e) => handleDeleteConversation(c.id, e)}
                      className="p-1 rounded hover:bg-rose-500/20 text-slate-400 hover:text-rose-400"
                      title="Delete chat"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>

                  {c.is_pinned && (
                    <Pin className="w-2.5 h-2.5 text-amber-400 shrink-0 absolute right-2 group-hover:hidden" />
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Phase 1-10 Architecture Modules Roadmap */}
        <div className="p-2.5 border-t border-slate-800 bg-slate-950/40 text-[10.5px]">
          <p className="text-[9.5px] uppercase font-bold text-slate-400 px-1 mb-1">Studio Roadmap</p>
          <div className="space-y-0.5 max-h-36 overflow-y-auto pr-1">
            {STUDIO_NAVIGATION.map(m => (
              <button 
                key={m.id}
                onClick={() => {
                  if (m.id === 'chat') setActiveView('chat');
                  else if (m.id === 'files') setActiveView('files');
                  else if (m.id === 'storage') setActiveView('storage');
                  else if (m.id === 'image_gen') setActiveView('image_gen');
                  else if (m.id === 'video_gen') setActiveView('video_gen');
                  else if (m.id === 'image_editor') setActiveView('image_editor');
                  else if (m.id === 'file_creator') setActiveView('file_creator');
                  else if (m.id === 'automations') setActiveView('automations');
                }}
                className={`w-full flex items-center justify-between p-1 px-1.5 rounded-lg text-left transition-colors ${
                  (activeView === m.id)
                    ? 'bg-amber-500/20 text-amber-300 font-semibold' 
                    : m.active 
                      ? 'text-slate-300 hover:bg-slate-800/60' 
                      : 'text-slate-500 hover:text-slate-400'
                }`}
              >
                <div className="flex items-center gap-1.5 truncate">
                  <m.icon className="w-3 h-3 shrink-0" />
                  <span className="truncate">{m.label}</span>
                </div>
                <span className={`text-[8px] font-mono px-1 rounded ${
                  m.active ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-400'
                }`}>
                  {m.badge}
                </span>
              </button>
            ))}
          </div>
        </div>
      </aside>

      {/* ============================================================== */}
      {/* MAIN WORKSPACE AREA */}
      {/* ============================================================== */}
      <main className="flex-1 flex flex-col h-full bg-slate-950 overflow-hidden relative">

        {/* TOP BAR: Controls, Brain Selector & Modals */}
        <header className="h-14 border-b border-slate-800 px-4 flex items-center justify-between bg-slate-900/60 backdrop-blur-md shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="p-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white lg:hidden cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>

            {/* Brain Selector Dropdown */}
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold text-slate-400 hidden sm:inline">Active Brain:</span>
              <select
                value={activeBrain}
                onChange={(e) => setActiveBrain(e.target.value)}
                className="bg-slate-950 border border-amber-500/40 text-amber-300 rounded-xl px-2.5 py-1 text-xs font-semibold focus:outline-none focus:border-amber-400 cursor-pointer"
              >
                <option value="auto">Auto Fallback (Groq + Gemini)</option>
                <option value="groq">Groq Brain (LLaMA 3.3 70B)</option>
                <option value="gemini">Google Gemini Brain (1.5 Flash)</option>
              </select>
            </div>

            {/* Protected Rule Pill */}
            <span className="hidden xl:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-[10px] text-emerald-300 font-mono">
              <ShieldCheck className="w-3 h-3 text-emerald-400" />
              Brain Protected (0 Gen Quota)
            </span>
          </div>

          {/* Quick Access Action Buttons */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Auto Voice Output Toggle */}
            <button
              onClick={() => setAutoVoiceReply(!autoVoiceReply)}
              className={`p-2 rounded-xl border text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                autoVoiceReply 
                  ? 'bg-amber-500/20 border-amber-500/40 text-amber-300' 
                  : 'bg-slate-800/80 border-slate-700 text-slate-400 hover:text-slate-200'
              }`}
              title={autoVoiceReply ? "Voice auto-read ON" : "Voice auto-read OFF"}
            >
              {autoVoiceReply ? <Volume2 className="w-3.5 h-3.5 text-amber-400" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span className="hidden md:inline text-[11px]">TTS Voice</span>
            </button>

            {/* Tasks & Notes Hub Shortcut */}
            <button
              onClick={() => setActiveView('tasks')}
              className={`p-2 rounded-xl border text-xs flex items-center gap-1.5 transition-all cursor-pointer ${
                activeView === 'tasks'
                  ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                  : 'bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-emerald-400 border-slate-700'
              }`}
              title="Open Assistant Tasks & Shared Info Hub"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden sm:inline text-[11px]">
                Tasks ({tasksList.filter(t => t.status !== 'completed').length})
              </span>
            </button>

            {/* Directives & Memory Modal */}
            <button
              onClick={openMemoryModal}
              className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-amber-400 border border-slate-700 hover:border-amber-500/30 text-xs flex items-center gap-1.5 transition-all cursor-pointer"
              title="Personal Directives & Memory"
            >
              <Database className="w-3.5 h-3.5 text-orange-400" />
              <span className="hidden sm:inline text-[11px]">Directives & Memory</span>
            </button>

            {/* Providers Status Button */}
            <button
              onClick={() => setShowProvidersModal(true)}
              className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-cyan-400 border border-slate-700 hover:border-cyan-500/30 text-xs flex items-center gap-1.5 transition-all cursor-pointer"
              title="AI Providers Architecture"
            >
              <Key className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden sm:inline text-[11px]">AI Providers</span>
            </button>

            {/* Registered Tools */}
            <button
              onClick={() => setShowToolsModal(true)}
              className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-emerald-400 border border-slate-700 hover:border-emerald-500/30 text-xs flex items-center gap-1.5 transition-all cursor-pointer"
              title="Orchestration Tools"
            >
              <Wrench className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden lg:inline text-[11px]">Tools</span>
            </button>
          </div>
        </header>

        {/* ============================================================== */}
        {/* VIEW 1: CHAT STUDIO */}
        {/* ============================================================== */}
        {activeView === 'chat' && (
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Messages Feed */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
              
              {/* Welcome Card if fresh/empty chat */}
              {messages.length === 0 && (
                <div className="max-w-2xl mx-auto my-6 p-6 rounded-3xl bg-slate-900/70 border border-slate-800 text-center space-y-4 backdrop-blur-md">
                  <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-tr from-amber-400 via-orange-500 to-amber-500 flex items-center justify-center text-slate-950 shadow-xl shadow-orange-500/20">
                    <BrainCircuit className="w-8 h-8" />
                  </div>
                  <div>
                    <h1 className="text-lg font-black text-white tracking-wide">
                      Private Personal AI Assistant & Creative Studio
                    </h1>
                    <p className="text-xs text-amber-400 font-semibold mt-0.5">
                      Phases 1-4 Active • Photoreal Creative Studio • Hafiz Ahmad Raza
                    </p>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-emerald-500/20 text-left text-[11.5px] text-slate-300 space-y-2">
                    <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
                      <ShieldCheck className="w-4 h-4" />
                      <span>Separated Provider Architecture Enforced:</span>
                    </div>
                    <p className="leading-relaxed">
                      Your <strong>Gemini</strong> and <strong>Groq</strong> API keys strictly power the thinking Brain (reasoning, prompt engineering, code and document analysis). All photorealistic image generation is executed through dedicated creative adapters (Fal.ai, Replicate, Stability) and saved directly into <strong>HAR-PERSONAL-AI/Images</strong> with <strong>0 creative generation token consumption</strong>.
                    </p>
                  </div>

                  {/* Quick Starters */}
                  <div className="pt-2">
                    <p className="text-[11px] font-bold uppercase text-slate-400 mb-2">Talk To Your Personal Assistant</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-left">
                      {[
                        "Give me my daily briefing with pending tasks, meetings, and saved notes",
                        "Remind me tomorrow at 4:00 PM to follow up with high-priority leads",
                        "Remember that my preferred meeting window is Mon–Fri 2pm–6pm PKT",
                        "Draft a client onboarding message and outline today's top 3 priorities"
                      ].map((starter, i) => (
                        <button
                          key={i}
                          onClick={() => handleSendMessage(starter)}
                          className="p-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-orange-500/40 text-xs text-slate-300 transition-colors text-left cursor-pointer"
                        >
                          💬 {starter}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Message Bubbles */}
              {messages.map((m, idx) => {
                const isUser = m.role === 'user';
                return (
                  <div 
                    key={idx}
                    className={`flex gap-3 max-w-3xl ${isUser ? 'ml-auto justify-end' : 'mr-auto justify-start'}`}
                  >
                    {!isUser && (
                      <div className="w-7 h-7 rounded-xl bg-gradient-to-tr from-amber-400 to-orange-500 text-slate-950 flex items-center justify-center shrink-0 mt-1 shadow-md shadow-orange-500/20">
                        <BrainCircuit className="w-4 h-4" />
                      </div>
                    )}

                    <div className={`space-y-1.5 max-w-[88%] ${isUser ? 'items-end' : 'items-start'}`}>
                      {/* Sender & Brain Badge Header */}
                      <div className="flex items-center gap-2 px-1 text-[10px] text-slate-400">
                        <span className="font-bold text-slate-300">
                          {isUser ? 'Hafiz Ahmad Raza' : 'Personal AI'}
                        </span>
                        {m.provider_used && (
                          <span className="px-1.5 py-0.2 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30 font-mono text-[9px]">
                            🧠 {m.provider_used}
                          </span>
                        )}
                        {m.fallback_used && (
                          <span className="px-1.5 py-0.2 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 font-mono text-[9px]">
                            Auto Fallback
                          </span>
                        )}
                      </div>

                      {/* User Attached Assets Preview Chips */}
                      {isUser && m.attached_files && m.attached_files.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 justify-end mb-1">
                          {m.attached_files.map((af, i) => (
                            <div key={i} className="flex items-center gap-1.5 px-2 py-1 rounded-xl bg-slate-900 border border-blue-500/40 text-[10.5px] text-slate-200">
                              {getFileIcon(af.file_type, af.filename)}
                              <span className="max-w-[140px] truncate">{af.filename}</span>
                              <span className="text-[9px] text-slate-400 font-mono">({formatSize(af.file_size)})</span>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Bubble Content */}
                      <div className={`rounded-2xl p-4 text-xs leading-relaxed relative group ${
                        isUser
                          ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-tr-sm shadow-md shadow-blue-600/20'
                          : 'bg-slate-900 border border-slate-800 text-slate-100 rounded-tl-sm'
                      }`}>
                        <p className="whitespace-pre-line select-text font-normal text-[12px]">{m.content}</p>

                        {/* Copy Button */}
                        <button
                          onClick={() => copyToClipboard(m.content, idx)}
                          className="absolute right-2 top-2 p-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                          title="Copy response"
                        >
                          {copiedIndex === idx ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        </button>
                      </div>

                      {/* Assistant Action Execution Pills (Saved Memory / Tasks Created / Completed) */}
                      {!isUser && Array.isArray(m.actions_taken) && m.actions_taken.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-0.5">
                          {m.actions_taken.map((act, aIdx) => (
                            <button
                              key={aIdx}
                              type="button"
                              onClick={() => setActiveView('tasks')}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[10px] font-semibold hover:bg-emerald-500/25 cursor-pointer"
                            >
                              <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                              <span>{act.label}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {isUser && (
                      <div className="w-7 h-7 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 mt-1 shadow-md shadow-blue-600/30">
                        <User className="w-4 h-4" />
                      </div>
                    )}
                  </div>
                );
              })}

              {loadingReply && (
                <div className="flex items-center gap-2 text-slate-400 text-xs py-2 max-w-xl">
                  <div className="w-7 h-7 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-300 flex items-center justify-center shrink-0">
                    <Zap className="w-4 h-4 animate-spin text-amber-400" />
                  </div>
                  <span className="italic text-[11.5px] text-amber-300">
                    Personal AI Brain is reasoning with {activeBrain.toUpperCase()}...
                  </span>
                </div>
              )}

              <div ref={chatBottomRef} />
            </div>

            {/* COMPOSER BAR & ATTACHMENT TRAY */}
            <div className="p-3 sm:p-4 bg-slate-900/90 border-t border-slate-800 shrink-0">
              
              {/* Pending Attachments Strip */}
              {pendingFiles.length > 0 && (
                <div className="max-w-4xl mx-auto mb-2 flex items-center gap-2 overflow-x-auto pb-1">
                  <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider shrink-0">
                    Attached Assets ({pendingFiles.length}):
                  </span>
                  {pendingFiles.map(file => (
                    <div 
                      key={file.id}
                      className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-slate-950 border border-amber-500/30 text-xs text-white shrink-0 shadow-sm"
                    >
                      {file.file_type === 'image' && file.preview_url ? (
                        <img src={file.preview_url} alt="" className="w-6 h-6 rounded object-cover border border-slate-700" />
                      ) : (
                        getFileIcon(file.file_type, file.filename)
                      )}
                      <div className="max-w-[150px] min-w-0">
                        <p className="truncate text-[11px] font-medium">{file.filename}</p>
                        <p className="text-[9px] text-slate-400 font-mono">{formatSize(file.file_size)} • {file.file_type.toUpperCase()}</p>
                      </div>
                      <span className="text-[9px] px-1 py-0.2 rounded bg-emerald-500/20 text-emerald-400 font-mono">
                        Analyzed
                      </span>
                      <button
                        onClick={() => removePendingFile(file.id)}
                        className="p-1 rounded-lg hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 cursor-pointer"
                        title="Remove attachment"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Uploading Status */}
              {isUploading && (
                <div className="max-w-4xl mx-auto mb-2 flex items-center gap-2 text-xs text-amber-300 font-mono animate-pulse">
                  <Zap className="w-3.5 h-3.5 text-amber-400 animate-spin" />
                  <span>Ingesting and analyzing multimodal asset with Python engine...</span>
                </div>
              )}

              {/* Upload Error */}
              {uploadError && (
                <div className="max-w-4xl mx-auto mb-2 p-2 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300 flex items-center justify-between">
                  <span>{uploadError}</span>
                  <button onClick={() => setUploadError('')} className="p-0.5 text-rose-400 hover:text-white">
                    <X className="w-3 h-3" />
                  </button>
                </div>
              )}

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage();
                }}
                className="flex items-end gap-2 max-w-4xl mx-auto"
              >
                {/* Voice Dictation (Mic) */}
                <button
                  type="button"
                  onClick={isRecording ? stopRecording : startRecording}
                  disabled={loadingReply}
                  className={`p-2.5 rounded-xl border transition-all cursor-pointer shrink-0 ${
                    isRecording 
                      ? 'bg-rose-500 text-white border-rose-400 animate-pulse' 
                      : 'bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-amber-400 border-slate-700'
                  }`}
                  title={isRecording ? "Stop voice dictation" : "Dictate voice instruction"}
                >
                  {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                </button>

                {/* File Attachment Button (Paperclip) */}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={loadingReply || isUploading}
                  className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-amber-400 border border-slate-700 transition-all cursor-pointer shrink-0"
                  title="Upload & Analyze Files (Images, Videos, Audio, PDFs, Code, Spreadsheets, ZIP)"
                >
                  <Paperclip className="w-4 h-4" />
                </button>

                {/* Textarea Input Box */}
                <div className="flex-1 bg-slate-950 border border-slate-800 rounded-2xl p-1.5 flex items-center focus-within:border-orange-500/60 transition-colors">
                  <textarea
                    rows={1}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSendMessage();
                      }
                    }}
                    placeholder={
                      pendingFiles.length > 0 
                        ? `Ask Brain questions regarding ${pendingFiles.length} attached asset(s)...` 
                        : "Give instruction, prompt, or attach media/code to analyze..."
                    }
                    disabled={loadingReply}
                    className="w-full bg-transparent px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none resize-none max-h-32"
                  />
                </div>

                {/* Send Button */}
                <button
                  type="submit"
                  disabled={loadingReply || (!input.trim() && pendingFiles.length === 0)}
                  className="p-2.5 rounded-xl bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 text-slate-950 font-bold shadow-md shadow-orange-500/20 cursor-pointer disabled:opacity-50 hover:opacity-90 transition-all shrink-0"
                  title="Send to Personal AI Brain"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>

              <p className="text-center text-[10px] text-slate-500 mt-2">
                Hafiz Ahmad Raza Private Studio • Multimodal Analysis Engine • Zero Quota Consumption
              </p>
            </div>
          </div>
        )}


        {/* ============================================================== */}
        {/* VIEW 2: MULTIMODAL ASSET LIBRARY & ANALYSIS (PHASE 2) */}
        {/* ============================================================== */}
        {activeView === 'files' && (
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
            
            {/* Header banner */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-3xl bg-slate-900 border border-slate-800">
              <div>
                <div className="flex items-center gap-2 text-amber-400 font-bold text-sm uppercase">
                  <Layers className="w-4 h-4" />
                  <span>Phase 2: Multimodal File Analysis & Asset Library</span>
                </div>
                <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
                  Inspect images, videos, audio recordings, documents, spreadsheets, code files, and ZIP packages. All assets are safely stored in admin storage and ready for deep contextual intelligence.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-md shadow-orange-500/20 cursor-pointer hover:opacity-90"
                >
                  <UploadCloud className="w-4 h-4" />
                  <span>Upload & Analyze</span>
                </button>
              </div>
            </div>

            {/* Filters and Search Bar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              {/* Category Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {[
                  { id: 'all', label: 'All Assets' },
                  { id: 'image', label: 'Images' },
                  { id: 'video', label: 'Videos' },
                  { id: 'audio', label: 'Audio' },
                  { id: 'document', label: 'Docs / PDFs' },
                  { id: 'spreadsheet', label: 'Spreadsheets' },
                  { id: 'code', label: 'Codebases' },
                  { id: 'archive', label: 'ZIP Archives' }
                ].map(cat => (
                  <button
                    key={cat.id}
                    onClick={() => setLibraryFilter(cat.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                      libraryFilter === cat.id
                        ? 'bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-500/20'
                        : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              {/* Search Query */}
              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search file name or analysis..."
                  value={librarySearch}
                  onChange={(e) => setLibrarySearch(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            {/* Asset Grid */}
            {loadingLibrary ? (
              <div className="text-center py-12 text-slate-400 text-xs">Loading multimodal assets...</div>
            ) : libraryFiles.length === 0 ? (
              <div className="text-center py-16 p-8 rounded-3xl bg-slate-900/50 border border-slate-800/80 space-y-3">
                <div className="w-12 h-12 mx-auto rounded-2xl bg-slate-800 text-slate-400 flex items-center justify-center">
                  <FolderOpen className="w-6 h-6" />
                </div>
                <h3 className="text-sm font-bold text-white">No Assets Found</h3>
                <p className="text-xs text-slate-400 max-w-md mx-auto">
                  Drag and drop files anywhere or click "Upload & Analyze" to begin inspecting media, code, spreadsheets, or documents.
                </p>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 text-xs font-semibold cursor-pointer border border-slate-700"
                >
                  Choose File from Device
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {libraryFiles.map(file => (
                  <div
                    key={file.id}
                    className="p-4 rounded-2xl bg-slate-900 border border-slate-800 hover:border-slate-700 space-y-3 transition-all flex flex-col justify-between"
                  >
                    <div className="space-y-2">
                      {/* File Card Header */}
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <div className="p-2 rounded-xl bg-slate-950 border border-slate-800">
                            {getFileIcon(file.file_type, file.filename)}
                          </div>
                          <div className="min-w-0">
                            <h4 className="text-xs font-bold text-white truncate" title={file.filename}>
                              {file.filename}
                            </h4>
                            <p className="text-[10px] text-slate-400 font-mono">
                              {formatSize(file.file_size)} • {file.file_type.toUpperCase()}
                            </p>
                          </div>
                        </div>

                        <span className="text-[9.5px] px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 font-mono shrink-0">
                          Indexed
                        </span>
                      </div>

                      {/* Visual Thumbnail (if image or video snapshot) */}
                      {file.preview_url && (file.file_type === 'image' || file.preview_url.endsWith('.jpg') || file.preview_url.endsWith('.png')) && (
                        <div className="w-full h-32 rounded-xl overflow-hidden bg-slate-950 border border-slate-800 relative">
                          <img 
                            src={file.preview_url} 
                            alt={file.filename} 
                            className="w-full h-full object-cover" 
                          />
                        </div>
                      )}

                      {/* Analysis Summary Excerpt */}
                      <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-[11px] text-slate-300 leading-relaxed font-sans line-clamp-4">
                        {file.analysis_summary || "No automated summary available."}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setSelectedFileModal(file)}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-white font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5 text-cyan-400" />
                          <span>Inspect</span>
                        </button>

                        <button
                          onClick={() => handleAttachAndChatWithFile(file)}
                          className="px-2.5 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-xs text-amber-300 font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <MessageCircle className="w-3.5 h-3.5 text-amber-400" />
                          <span>Chat</span>
                        </button>

                        <button
                          onClick={() => handleSyncFileToDrive(file.id)}
                          disabled={syncingFileId === file.id}
                          className="px-2 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-emerald-400 text-xs flex items-center gap-1 cursor-pointer"
                          title="Sync to Google Drive HAR-PERSONAL-AI hierarchy"
                        >
                          <Cloud className={`w-3.5 h-3.5 ${syncingFileId === file.id ? 'animate-spin text-emerald-400' : ''}`} />
                        </button>
                      </div>

                      <button
                        onClick={(e) => handleDeleteLibraryFile(file.id, file.filename, e)}
                        className="p-1.5 rounded-lg hover:bg-rose-500/20 text-slate-500 hover:text-rose-400 transition-colors cursor-pointer"
                        title="Delete Asset"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                  </div>
                ))}
              </div>
            )}

          </div>
        )}


        {/* ============================================================== */}
        {/* VIEW 3: GOOGLE DRIVE STORAGE & HIERARCHY (PHASE 3) */}
        {/* ============================================================== */}
        {activeView === 'storage' && (
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
            
            {/* Storage Hero Header */}
            <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Database className="w-5 h-5 text-amber-400" />
                    <h3 className="text-sm font-black text-white uppercase tracking-wider">
                      Google Drive Cloud Storage & File Hierarchy (Phase 3)
                    </h3>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Integrated with owner Google account: <span className="font-bold text-amber-300 font-mono">{storageStatus?.account_email || driveEmailInput}</span>. All assets are organized under the master <span className="font-mono text-cyan-300">HAR-PERSONAL-AI/</span> hierarchy.
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={handleInitFolders}
                    className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <FolderCheck className="w-4 h-4 text-emerald-400" />
                    <span>Verify Hierarchy</span>
                  </button>

                  <button
                    onClick={() => setShowDriveConfigModal(true)}
                    className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Key className="w-4 h-4 text-cyan-400" />
                    <span>OAuth / Settings</span>
                  </button>

                  <button
                    onClick={handleRunCleanup}
                    disabled={cleaningTemp}
                    className="px-3 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors disabled:opacity-50"
                  >
                    <Trash2 className="w-4 h-4 text-rose-400" />
                    <span>{cleaningTemp ? "Cleaning..." : "Clean Temp Files"}</span>
                  </button>
                </div>
              </div>

              {/* Quota Gauge & Threshold Alerts */}
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <HardDrive className="w-4 h-4 text-amber-400" />
                    <span className="font-bold text-slate-200">Storage Allocation & Quota</span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      ({storageStatus?.used_formatted || '0 B'} used of {storageStatus?.total_capacity_formatted || '15.0 GB'})
                    </span>
                  </div>
                  <span className={`font-mono text-xs font-bold ${
                    (storageStatus?.usage_percentage || 0) >= 90 ? 'text-rose-400' :
                    (storageStatus?.usage_percentage || 0) >= 80 ? 'text-amber-400' : 'text-emerald-400'
                  }`}>
                    {storageStatus?.usage_percentage || 0}% Used
                  </span>
                </div>

                {/* Progress bar */}
                <div className="w-full h-2.5 rounded-full bg-slate-900 overflow-hidden border border-slate-800">
                  <div 
                    className={`h-full transition-all duration-500 rounded-full ${
                      (storageStatus?.usage_percentage || 0) >= 90 ? 'bg-gradient-to-r from-orange-500 to-rose-600' :
                      (storageStatus?.usage_percentage || 0) >= 80 ? 'bg-gradient-to-r from-amber-400 to-orange-500' :
                      'bg-gradient-to-r from-emerald-500 to-amber-400'
                    }`}
                    style={{ width: `${Math.min(100, Math.max(2, storageStatus?.usage_percentage || 0))}%` }}
                  />
                </div>

                {/* Warning notice if >= 80% or 90% */}
                {storageStatus?.warning_alert && (
                  <div className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-xs text-amber-300 flex items-center gap-2 mt-2">
                    <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>{storageStatus.warning_alert}</span>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between text-[10.5px] text-slate-400 pt-1">
                  <span>Free Space: <strong className="text-slate-200">{storageStatus?.free_formatted || '15.0 GB'}</strong></span>
                  <span>Retention: <strong>Temp {tempRetentionDays} days</strong> • <strong>Raw {rawRetentionDays} days</strong></span>
                  <span className="text-emerald-400">🛡️ Safe Deletion Guard Enforced</span>
                </div>
              </div>
            </div>

            {/* Hostinger MySQL Database & Google Drive Cloud Vault Shield */}
            <div className="p-5 rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-indigo-500/30 shadow-xl space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-emerald-400" />
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                      Hostinger MySQL Database & Git Pull Shield
                    </h4>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300">
                      MySQL Active • Immune to Pulls
                    </span>
                  </div>
                  <p className="text-xs text-slate-300">
                    Connected to Hostinger Managed MySQL (<span className="text-cyan-300 font-mono">u181076470_har_db</span>). All client accounts, passwords, avatars, and deliverables are stored on Hostinger's database server and mirrored to Google Drive (<span className="text-amber-300 font-mono">meharhammad994@gmail.com</span>). Data remains permanently saved and safe across all git pulls.
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={handleSyncDbToDrive}
                    disabled={dbSyncing}
                    className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-bold flex items-center gap-2 cursor-pointer transition-all shadow-md shadow-blue-500/20 disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${dbSyncing ? 'animate-spin' : ''}`} />
                    <span>{dbSyncing ? 'Syncing...' : 'Sync Database Backup'}</span>
                  </button>

                  <button
                    onClick={handleRestoreDbFromDrive}
                    disabled={dbRestoring}
                    className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-2 cursor-pointer transition-colors disabled:opacity-50"
                  >
                    <Database className="w-3.5 h-3.5 text-cyan-400" />
                    <span>{dbRestoring ? 'Rehydrating...' : 'Restore from Vault'}</span>
                  </button>
                </div>
              </div>

              {dbSyncMessage && (
                <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-xs text-emerald-300 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{dbSyncMessage}</span>
                </div>
              )}
            </div>

            {/* HAR-PERSONAL-AI Folder Hierarchy Explorer */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <FolderOpen className="w-4 h-4 text-amber-400" />
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                    HAR-PERSONAL-AI Folder Structure ({Object.keys(storageStatus?.folders || {}).length} Folders)
                  </h4>
                </div>
                <button
                  onClick={() => setSelectedStorageFolder('all')}
                  className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                    selectedStorageFolder === 'all' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  View All Assets
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3">
                {storageStatus?.folders && Object.entries(storageStatus.folders).map(([name, data]) => {
                  const isSelected = selectedStorageFolder === name;
                  return (
                    <div
                      key={name}
                      onClick={() => setSelectedStorageFolder(isSelected ? 'all' : name)}
                      className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                        isSelected 
                          ? 'bg-amber-500/15 border-amber-500/50 text-white shadow-lg shadow-amber-500/10' 
                          : 'bg-slate-900 border-slate-800 hover:border-slate-700 text-slate-300'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <FolderOpen className={`w-4 h-4 ${isSelected ? 'text-amber-400' : 'text-slate-400'}`} />
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-950 text-slate-400">
                            {data.count} items
                          </span>
                        </div>
                        <h5 className="text-xs font-bold truncate text-white">{name}</h5>
                        <p className="text-[10px] text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                          {FOLDER_DESCRIPTIONS[name] || "Personal AI storage partition"}
                        </p>
                      </div>

                      <div className="pt-2 mt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px] font-mono">
                        <span className="text-amber-400">{data.size_formatted}</span>
                        <span className="text-slate-400">{isSelected ? 'Active Filter' : 'Filter'}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Stored Assets Browser Table */}
            <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Archive className="w-4 h-4 text-cyan-400" />
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                    Stored Assets ({storedAssets.length}) {selectedStorageFolder !== 'all' ? `in ${selectedStorageFolder}` : ''}
                  </h4>
                </div>

                <div className="relative w-full sm:w-64">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search stored files..."
                    value={storageSearch}
                    onChange={(e) => setStorageSearch(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {storedAssets.length === 0 ? (
                <div className="text-center py-12 text-slate-400 text-xs">
                  No assets stored in this partition yet. Files uploaded or generated will automatically populate this folder.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-slate-300">
                    <thead className="text-[10px] uppercase font-bold text-slate-400 border-b border-slate-800 bg-slate-950/40">
                      <tr>
                        <th className="py-2.5 px-3">Asset</th>
                        <th className="py-2.5 px-3">Folder</th>
                        <th className="py-2.5 px-3">Size</th>
                        <th className="py-2.5 px-3">Google Drive Link</th>
                        <th className="py-2.5 px-3">Retention</th>
                        <th className="py-2.5 px-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/80">
                      {storedAssets.map(asset => (
                        <tr key={asset.id} className="hover:bg-slate-800/40 transition-colors">
                          <td className="py-2.5 px-3">
                            <div className="flex items-center gap-2 min-w-0">
                              {getFileIcon(asset.file_type, asset.filename)}
                              <span className="font-medium text-white truncate max-w-xs" title={asset.filename}>
                                {asset.filename}
                              </span>
                            </div>
                          </td>
                          <td className="py-2.5 px-3">
                            <span className="px-2 py-0.5 rounded-lg bg-slate-950 border border-slate-800 text-[10px] font-mono text-amber-300">
                              {asset.folder_name}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 font-mono text-[11px] text-slate-400">
                            {asset.size_formatted}
                          </td>
                          <td className="py-2.5 px-3">
                            {asset.drive_web_url ? (
                              <a
                                href={asset.drive_web_url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 text-[11px] text-cyan-400 hover:text-cyan-300 underline font-mono"
                              >
                                <span>Open in Drive</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            ) : (
                              <span className="text-[10.5px] text-slate-400 font-mono">Local Mirror Active</span>
                            )}
                          </td>
                          <td className="py-2.5 px-3">
                            {asset.is_temporary ? (
                              <span className="px-1.5 py-0.5 rounded bg-rose-500/15 border border-rose-500/30 text-[9.5px] text-rose-300 font-mono">
                                Temporary ({asset.retention_expires_at ? new Date(asset.retention_expires_at).toLocaleDateString() : 'Active'})
                              </span>
                            ) : (
                              <span className="px-1.5 py-0.5 rounded bg-emerald-500/10 text-[9.5px] text-emerald-400 font-mono">
                                Preserved
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 px-3 text-right">
                            <button
                              onClick={(e) => handleDeleteStoredAsset(asset.id, asset.filename, e)}
                              className="p-1 rounded hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition-colors cursor-pointer"
                              title="Delete or Archive Asset"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

          </div>
        )}


        {/* ============================================================== */}
        {/* VIEW 4: PROFESSIONAL IMAGE GENERATION STUDIO (PHASE 4) */}
        {/* ============================================================== */}
        {activeView === 'image_gen' && (
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
            
            {/* Header banner */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-3xl bg-slate-900 border border-slate-800">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-amber-400" />
                  <h3 className="text-sm font-black text-white uppercase tracking-wider">
                    Phase 4: Professional Image Generation & Editing Studio
                  </h3>
                </div>
                <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
                  Generate photorealistic visuals, luxury product creatives, executive portraits, and architectural photography. Gemini & Groq engineer prompt optics, specialized providers execute generation, and outputs are automatically preserved under <span className="font-mono text-cyan-300">HAR-PERSONAL-AI/Images</span>.
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => setShowCreativeProvidersModal(true)}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Key className="w-4 h-4 text-cyan-400" />
                  <span>Creative Adapters (Fal/Replicate/Stability)</span>
                </button>
              </div>
            </div>

            {/* Studio Workspace Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* LEFT COLUMN: Prompt Director & Generation Controls */}
              <div className="lg:col-span-5 space-y-4">
                
                {/* Prompt Box & Brain Enhancer */}
                <div className="p-4 rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase text-amber-400 flex items-center gap-1.5">
                      <Wand2 className="w-3.5 h-3.5" />
                      <span>Creative Prompt Director</span>
                    </span>
                    <button
                      type="button"
                      onClick={handleEnhanceImagePrompt}
                      disabled={isEnhancingPrompt || !imagePrompt.trim()}
                      className="px-2.5 py-1 rounded-xl bg-gradient-to-r from-amber-500/20 to-orange-500/20 hover:from-amber-500/30 hover:to-orange-500/30 border border-amber-500/40 text-[10.5px] font-bold text-amber-300 flex items-center gap-1 cursor-pointer disabled:opacity-50 transition-all"
                    >
                      <Zap className={`w-3 h-3 ${isEnhancingPrompt ? 'animate-spin text-amber-400' : ''}`} />
                      <span>{isEnhancingPrompt ? 'Brain Thinking...' : '🧠 Enhance Prompt'}</span>
                    </button>
                  </div>

                  <textarea
                    rows={3}
                    value={imagePrompt}
                    onChange={(e) => setImagePrompt(e.target.value)}
                    placeholder="Describe image in plain words (e.g. 'A sleek luxury perfume bottle with water droplets on a dark slate stone surface under moody rim lighting')..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 resize-none leading-relaxed"
                  />

                  {/* Enhanced Prompt Display */}
                  {enhancedImagePrompt && (
                    <div className="p-3 rounded-2xl bg-slate-950/90 border border-amber-500/30 space-y-1 text-xs">
                      <div className="flex items-center justify-between text-[10px] text-amber-400 font-bold uppercase">
                        <span>Brain Engineered Prompt (8K Optics):</span>
                        <button
                          onClick={() => setEnhancedImagePrompt('')}
                          className="text-slate-400 hover:text-white"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                      <p className="text-[11px] text-slate-200 leading-relaxed font-sans">{enhancedImagePrompt}</p>
                    </div>
                  )}

                  {/* Negative Prompt */}
                  <div>
                    <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                      Negative Prompt (Avoid Artifacts)
                    </label>
                    <input
                      type="text"
                      value={negativeImagePrompt}
                      onChange={(e) => setNegativeImagePrompt(e.target.value)}
                      placeholder="blurry, distorted, bad anatomy, deformed fingers, extra limbs, watermark..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-[11px] text-slate-300 placeholder-slate-600 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>

                {/* Style Category Selector */}
                <div className="p-4 rounded-3xl bg-slate-900 border border-slate-800 space-y-2.5">
                  <span className="text-[11px] font-bold uppercase text-slate-300 block">
                    Style & Category Preset
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {IMAGE_STYLES.map(st => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => setImageStyle(st.id)}
                        className={`p-2 rounded-xl text-[11px] font-semibold text-left flex items-center gap-2 border transition-all cursor-pointer ${
                          imageStyle === st.id
                            ? 'bg-amber-500/20 border-amber-500/50 text-amber-300 font-bold'
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                        }`}
                      >
                        <span className="text-sm">{st.icon}</span>
                        <span className="truncate">{st.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Aspect Ratio & Variations Controls */}
                <div className="p-4 rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
                  <div>
                    <span className="text-[11px] font-bold uppercase text-slate-300 block mb-2">
                      Aspect Ratio & Canvas Dimensions
                    </span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {ASPECT_RATIOS.map(ar => (
                        <button
                          key={ar.id}
                          type="button"
                          onClick={() => setImageAspectRatio(ar.id)}
                          className={`p-2 rounded-xl text-center border transition-all cursor-pointer ${
                            imageAspectRatio === ar.id
                              ? 'bg-amber-500/20 border-amber-500/50 text-amber-300 font-bold'
                              : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          <p className="text-xs font-bold">{ar.id}</p>
                          <p className="text-[9px] text-slate-400 font-mono">{ar.dims}</p>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-slate-300 block">Variations</span>
                      <span className="text-[10px] text-slate-400">Number of image outputs</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4].map(num => (
                        <button
                          key={num}
                          type="button"
                          onClick={() => setImageVariations(num)}
                          className={`w-8 h-8 rounded-xl font-mono text-xs font-bold transition-all cursor-pointer ${
                            imageVariations === num
                              ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                              : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                          }`}
                        >
                          {num}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Creative Provider Selector */}
                  <div className="pt-2 border-t border-slate-800/80">
                    <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                      Creative Generation Provider
                    </label>
                    <select
                      value={imageProvider}
                      onChange={(e) => setImageProvider(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-amber-500 cursor-pointer"
                    >
                      <option value="auto">Autonomous Creative Engine (Flux.1 / SDXL - Default)</option>
                      <option value="fal_ai">Fal.ai Flux.1 Pro (External Adapter)</option>
                      <option value="replicate">Replicate Flux Schnell (External Adapter)</option>
                      <option value="stability">Stability AI SD3.5 (External Adapter)</option>
                    </select>
                  </div>

                  {/* Generate Button */}
                  <button
                    type="button"
                    onClick={() => handleGenerateImages()}
                    disabled={isGeneratingImages || !imagePrompt.trim()}
                    className="w-full py-3 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-orange-500/25 cursor-pointer hover:brightness-110 disabled:opacity-50 transition-all"
                  >
                    <Sparkles className={`w-4 h-4 ${isGeneratingImages ? 'animate-spin' : ''}`} />
                    <span>{isGeneratingImages ? 'Rendering Photorealistic Artwork...' : '✨ Generate Photorealistic Image'}</span>
                  </button>
                </div>

              </div>

              {/* RIGHT COLUMN: Output Canvas & Professional Editing Suite */}
              <div className="lg:col-span-7 space-y-4">
                
                {/* Generation Canvas / Gallery */}
                <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-4 min-h-[420px] flex flex-col justify-between">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <div className="flex items-center gap-2">
                      <ImageIcon className="w-4 h-4 text-amber-400" />
                      <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                        Creative Results Canvas
                      </h4>
                    </div>

                    {activeGenerationMeta && (
                      <span className="text-[10px] font-mono text-emerald-400 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30">
                        {activeGenerationMeta.provider_used} • {activeGenerationMeta.dimensions}
                      </span>
                    )}
                  </div>

                  {/* Results Display */}
                  {isGeneratingImages ? (
                    <div className="text-center py-24 space-y-3">
                      <div className="w-14 h-14 mx-auto rounded-3xl bg-amber-500/20 text-amber-400 border border-amber-500/40 flex items-center justify-center animate-spin">
                        <Sparkles className="w-7 h-7" />
                      </div>
                      <h4 className="text-sm font-bold text-white">Synthesizing High-Detail Pixels...</h4>
                      <p className="text-xs text-slate-400 max-w-sm mx-auto">
                        Executing multi-step diffusion pipeline with photorealistic lighting, material optics, and negative prompt filtering.
                      </p>
                    </div>
                  ) : generatedImagesList.length === 0 ? (
                    <div className="text-center py-16 space-y-4">
                      <div className="w-14 h-14 mx-auto rounded-3xl bg-slate-950 text-slate-400 flex items-center justify-center border border-slate-800">
                        <Palette className="w-7 h-7 text-amber-400" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-white">Studio Canvas Ready</h4>
                        <p className="text-xs text-slate-400 max-w-md mx-auto mt-1">
                          Enter your prompt or choose one of our recommended creative starters below to generate photorealistic imagery immediately.
                        </p>
                      </div>

                      {/* Creative Starters */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-w-lg mx-auto text-left pt-2">
                        {[
                          "Luxury black perfume bottle on slate rock with water droplets, soft golden hour rim lighting",
                          "Executive portrait of tech founder in modern glass boardroom, 85mm f/1.4 lens, natural skin",
                          "Modern minimalist glass villa nestled in Scandinavian forest at twilight, architectural photo",
                          "Commercial advertising photo of sleek titanium wireless headphones floating over dark water"
                        ].map((starter, i) => (
                          <button
                            key={i}
                            onClick={() => {
                              setImagePrompt(starter);
                              handleGenerateImages(starter);
                            }}
                            className="p-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-[11px] text-slate-300 text-left transition-colors cursor-pointer"
                          >
                            ✨ {starter}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className={`grid gap-3 ${
                        generatedImagesList.length === 1 ? 'grid-cols-1' :
                        generatedImagesList.length === 2 ? 'grid-cols-2' :
                        'grid-cols-2'
                      }`}>
                        {generatedImagesList.map((imgUrl, i) => {
                          const isSelectedForEdit = selectedEditImage === imgUrl;
                          return (
                            <div
                              key={i}
                              onClick={() => setSelectedEditImage(imgUrl)}
                              className={`group relative rounded-2xl overflow-hidden bg-slate-950 border-2 transition-all cursor-pointer ${
                                isSelectedForEdit
                                  ? 'border-amber-400 shadow-xl shadow-amber-500/20'
                                  : 'border-slate-800 hover:border-slate-700'
                              }`}
                            >
                              <img
                                src={imgUrl}
                                alt={`Generated variation ${i+1}`}
                                className="w-full h-64 object-cover"
                              />

                              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                <a
                                  href={imgUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="p-2 rounded-xl bg-slate-900/90 text-white hover:text-cyan-400 transition-colors"
                                  title="Open Full Resolution"
                                >
                                  <ZoomIn className="w-4 h-4" />
                                </a>
                                <a
                                  href={imgUrl}
                                  download={`har_creative_${i+1}.png`}
                                  className="p-2 rounded-xl bg-slate-900/90 text-white hover:text-emerald-400 transition-colors"
                                  title="Download Image"
                                >
                                  <Download className="w-4 h-4" />
                                </a>
                              </div>

                              <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-lg bg-slate-950/80 text-[9.5px] font-mono text-white">
                                Var {i+1} {isSelectedForEdit ? '• Selected for Edit' : ''}
                              </span>
                            </div>
                          );
                        })}
                      </div>

                      <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs">
                        <span className="text-slate-400 text-[11px]">
                          Auto-preserved in: <strong className="text-cyan-400 font-mono">HAR-PERSONAL-AI/Images</strong>
                        </span>
                        <span className="text-[10px] text-emerald-400 font-mono">
                          ✓ Non-Destructive Storage Synced
                        </span>
                      </div>
                    </div>
                  )}

                  {/* PROFESSIONAL IMAGE EDITING TOOLBOX */}
                  {generatedImagesList.length > 0 && (
                    <div className="pt-4 border-t border-slate-800 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold uppercase text-amber-400 flex items-center gap-1.5">
                          <Scissors className="w-3.5 h-3.5" />
                          <span>Professional Editing Toolbox</span>
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {selectedEditImage ? "Editing Selected Image" : "Select image to apply edits"}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                        {/* Remove Background */}
                        <button
                          type="button"
                          onClick={() => handleEditStudioImage("remove_background")}
                          disabled={isEditingImage || !selectedEditImage}
                          className="p-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-200 flex flex-col items-center justify-center gap-1 transition-all cursor-pointer disabled:opacity-50"
                        >
                          <Scissors className="w-4 h-4 text-rose-400" />
                          <span className="font-semibold text-[11px]">Remove BG</span>
                        </button>

                        {/* Upscale 2x HD */}
                        <button
                          type="button"
                          onClick={() => handleEditStudioImage("upscale", { scale: 2 })}
                          disabled={isEditingImage || !selectedEditImage}
                          className="p-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-200 flex flex-col items-center justify-center gap-1 transition-all cursor-pointer disabled:opacity-50"
                        >
                          <Maximize2 className="w-4 h-4 text-cyan-400" />
                          <span className="font-semibold text-[11px]">2x Upscale HD</span>
                        </button>

                        {/* Enhance Lighting */}
                        <button
                          type="button"
                          onClick={() => handleEditStudioImage("enhance_lighting", { preset: "cinematic_warm" })}
                          disabled={isEditingImage || !selectedEditImage}
                          className="p-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-200 flex flex-col items-center justify-center gap-1 transition-all cursor-pointer disabled:opacity-50"
                        >
                          <SunMedium className="w-4 h-4 text-amber-400" />
                          <span className="font-semibold text-[11px]">Warm Lighting</span>
                        </button>

                        {/* Retouch & Denoise */}
                        <button
                          type="button"
                          onClick={() => handleEditStudioImage("retouch")}
                          disabled={isEditingImage || !selectedEditImage}
                          className="p-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-200 flex flex-col items-center justify-center gap-1 transition-all cursor-pointer disabled:opacity-50"
                        >
                          <Palette className="w-4 h-4 text-emerald-400" />
                          <span className="font-semibold text-[11px]">Retouch & Polish</span>
                        </button>
                      </div>

                      {isEditingImage && (
                        <div className="text-center py-2 text-xs text-amber-300 font-mono animate-pulse">
                          Applying professional optical transformation & saving to HAR-PERSONAL-AI/Images...
                        </div>
                      )}
                    </div>
                  )}

                </div>

                {/* Recent History Strip */}
                {imageStudioHistory.length > 0 && (
                  <div className="p-4 rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
                    <span className="text-[11px] font-bold uppercase text-slate-400 block">
                      Recent Studio Generations ({imageStudioHistory.length})
                    </span>
                    <div className="flex items-center gap-2 overflow-x-auto pb-1">
                      {imageStudioHistory.map((h, idx) => {
                        const firstImg = h.images && h.images.length > 0 ? h.images[0] : null;
                        if (!firstImg) return null;
                        return (
                          <div
                            key={idx}
                            onClick={() => {
                              setImagePrompt(h.user_prompt);
                              if (h.enhanced_prompt) setEnhancedImagePrompt(h.enhanced_prompt);
                              if (h.style) setImageStyle(h.style);
                              if (h.aspect_ratio) setImageAspectRatio(h.aspect_ratio);
                              if (h.images) setGeneratedImagesList(h.images);
                              setSelectedEditImage(h.images[0]);
                            }}
                            className="relative w-20 h-20 rounded-xl overflow-hidden bg-slate-950 border border-slate-800 hover:border-amber-400 shrink-0 cursor-pointer transition-all"
                            title={h.user_prompt}
                          >
                            <img src={firstImg} alt="" className="w-full h-full object-cover" />
                            <span className="absolute bottom-1 left-1 px-1 py-0.2 rounded bg-black/70 text-[8px] font-mono text-white">
                              {h.style}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

              </div>

            </div>

          </div>
        )}

        {/* ============================================================== */}
        {/* VIEW 5: PROFESSIONAL VIDEO GENERATION & EDITING STUDIO (PHASE 5) */}
        {/* ============================================================== */}
        {activeView === 'video_gen' && (
          <div className="flex-1 flex flex-col h-full bg-slate-950 overflow-y-auto">
            
            {/* Studio Header */}
            <div className="p-4 border-b border-slate-800 bg-slate-900/60 backdrop-blur-md flex flex-wrap items-center justify-between gap-3 sticky top-0 z-30">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-2xl bg-gradient-to-tr from-purple-500 to-indigo-600 text-white shadow-lg shadow-purple-500/20">
                  <Film className="w-5 h-5" />
                </div>
                <div>
                  <h1 className="text-base font-black text-white uppercase tracking-wider flex items-center gap-2">
                    HAR Cinema & Video Studio
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
                      Phase 5 Active
                    </span>
                  </h1>
                  <p className="text-xs text-slate-400">
                    Multimodal Video Generation (15s to 200m), Brain Screenplays, Multi-Clip Concat & FFmpeg Assembly
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowVideoProvidersModal(true)}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-purple-300 border border-purple-500/30 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all"
                  title="Configure Runway, Kling, Luma, Fal.ai"
                >
                  <Key className="w-3.5 h-3.5" />
                  <span>Video Providers</span>
                </button>
              </div>
            </div>

            {/* Studio Workspace Grid */}
            <div className="flex-1 p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 max-w-7xl mx-auto w-full">
              
              {/* LEFT COLUMN: Creative Prompt Director & Screenplay (5 Cols) */}
              <div className="lg:col-span-5 space-y-4">
                
                {/* Prompt Card */}
                <div className="p-4 md:p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-4 shadow-xl">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase text-purple-400 flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4" />
                      1. Creative Video Director
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">
                      {videoDuration >= 60 ? `${Math.round(videoDuration / 60)} min` : `${videoDuration} sec`}
                    </span>
                  </div>

                  <div>
                    <label className="text-[11px] text-slate-400 block mb-1">
                      Production Concept or Story Prompt
                    </label>
                    <textarea
                      rows={3}
                      value={videoPrompt}
                      onChange={(e) => setVideoPrompt(e.target.value)}
                      placeholder="e.g. Cinematic commercial showcasing HAR Web Solutions AI headquarters with futuristic hologram displays and sleek executive lounges..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 font-sans resize-none leading-relaxed"
                    />
                  </div>

                  {/* Duration Selector: 15s to 200m */}
                  <div className="space-y-1.5">
                    <label className="text-[11px] text-slate-400 block">
                      Target Duration: <span className="text-purple-300 font-bold font-mono">
                        {videoDuration >= 60 ? `${(videoDuration / 60).toFixed(0)} min (${videoDuration}s)` : `${videoDuration} seconds`}
                      </span>
                    </label>
                    <div className="grid grid-cols-5 gap-1.5">
                      {[
                        { label: '15s', sec: 15 },
                        { label: '30s', sec: 30 },
                        { label: '60s', sec: 60 },
                        { label: '2m', sec: 120 },
                        { label: '5m', sec: 300 },
                        { label: '15m', sec: 900 },
                        { label: '30m', sec: 1800 },
                        { label: '60m', sec: 3600 },
                        { label: '120m', sec: 7200 },
                        { label: '200m', sec: 12000 }
                      ].map(dur => (
                        <button
                          key={dur.sec}
                          type="button"
                          onClick={() => setVideoDuration(dur.sec)}
                          className={`py-1 rounded-xl text-[10px] font-mono font-bold transition-all cursor-pointer ${
                            videoDuration === dur.sec
                              ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30'
                              : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                          }`}
                        >
                          {dur.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Aspect Ratio & Resolution Grid */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] text-slate-400 block mb-1">Aspect Ratio</label>
                      <select
                        value={videoAspectRatio}
                        onChange={(e) => setVideoAspectRatio(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-purple-500 font-mono"
                      >
                        <option value="16:9">16:9 Landscape (YouTube/TV)</option>
                        <option value="9:16">9:16 Vertical (Shorts/Reels)</option>
                        <option value="1:1">1:1 Square (Instagram/Feed)</option>
                        <option value="4:5">4:5 Social (Facebook/Insta)</option>
                        <option value="21:9">21:9 UltraWide Cinema</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[11px] text-slate-400 block mb-1">Resolution</label>
                      <select
                        value={videoResolution}
                        onChange={(e) => setVideoResolution(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-purple-500 font-mono"
                      >
                        <option value="1080p">1080p Full HD</option>
                        <option value="720p">720p HD Ready</option>
                        <option value="4k">4K Cinema UltraHD</option>
                      </select>
                    </div>
                  </div>

                  {/* Style & Creative Provider */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] text-slate-400 block mb-1">Visual Aesthetic</label>
                      <select
                        value={videoStyle}
                        onChange={(e) => setVideoStyle(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-purple-500"
                      >
                        <option value="cinematic">Cinematic 4K Masterpiece</option>
                        <option value="photorealistic">Photorealistic Commercial</option>
                        <option value="documentary">National Geographic Documentary</option>
                        <option value="tech_studio">High-Tech Corporate Studio</option>
                        <option value="anime">Anime / Cyberpunk Animation</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[11px] text-slate-400 block mb-1">Creative Provider</label>
                      <select
                        value={videoProvider}
                        onChange={(e) => setVideoProvider(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-purple-500 font-mono"
                      >
                        <option value="auto">Auto Selection</option>
                        <option value="autonomous_engine">Autonomous Cinema Engine</option>
                        <option value="runway">Runway Gen-3 Alpha</option>
                        <option value="kling">Kling AI Video</option>
                        <option value="luma">Luma Dream Machine</option>
                        <option value="fal_ai">Fal.ai Video API</option>
                      </select>
                    </div>
                  </div>

                  {/* Action Buttons: Plan Script & Generate Production */}
                  <div className="space-y-2 pt-2">
                    <button
                      type="button"
                      disabled={isPlanningScript || !videoPrompt.trim()}
                      onClick={handlePlanVideoScript}
                      className="w-full py-2 rounded-2xl bg-slate-950 border border-purple-500/40 hover:bg-purple-950/40 text-purple-300 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 transition-all"
                    >
                      <BrainCircuit className="w-4 h-4 text-purple-400" />
                      <span>{isPlanningScript ? "Brain Screenplay Architect Planning..." : "1. Plan Screenplay with Brain"}</span>
                    </button>

                    <button
                      type="button"
                      disabled={isGeneratingVideo || !videoPrompt.trim()}
                      onClick={handleGenerateVideo}
                      className="w-full py-2.5 rounded-2xl bg-gradient-to-r from-purple-500 via-indigo-600 to-purple-600 hover:brightness-110 text-white font-black text-xs flex items-center justify-center gap-2 shadow-lg shadow-purple-600/30 cursor-pointer disabled:opacity-50 transition-all"
                    >
                      <Film className="w-4 h-4" />
                      <span>{isGeneratingVideo ? "Generating & Assembling Master Video..." : "2. Generate Master Video Production"}</span>
                    </button>
                  </div>

                </div>

                {/* Brain Storyboard Script View */}
                {videoScript && (
                  <div className="p-4 rounded-3xl bg-slate-900 border border-slate-800 space-y-3 shadow-xl">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase text-purple-400 flex items-center gap-1.5">
                        <Clapperboard className="w-4 h-4" />
                        Screenplay Storyboard ({videoScript.scenes ? videoScript.scenes.length : 0} Scenes)
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">
                        {videoScript.target_duration_seconds}s Total
                      </span>
                    </div>

                    <p className="text-xs text-slate-300 font-semibold">{videoScript.title}</p>
                    {videoScript.summary && (
                      <p className="text-[11px] text-slate-400 italic">{videoScript.summary}</p>
                    )}

                    <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                      {videoScript.scenes && videoScript.scenes.map((sc, i) => (
                        <div key={i} className="p-2.5 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
                          <div className="flex items-center justify-between text-[10px] font-mono">
                            <span className="text-purple-300 font-bold">Scene {sc.scene_number} • {sc.duration_seconds}s</span>
                            <span className="text-slate-400">{sc.transition}</span>
                          </div>
                          <p className="text-[11px] text-slate-200">{sc.visual_prompt}</p>
                          {sc.voiceover_text && (
                            <p className="text-[10.5px] text-amber-300 font-mono">🎙️ "{sc.voiceover_text}"</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              </div>

              {/* RIGHT COLUMN: Cinema Master Player, Editing Toolbox & Clips (7 Cols) */}
              <div className="lg:col-span-7 space-y-4">
                
                {/* Master Video Player Card */}
                <div className="p-4 md:p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-4 shadow-xl">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase text-purple-400 flex items-center gap-1.5">
                      <Play className="w-4 h-4" />
                      Master Video Player & Inspector
                    </span>
                    {currentVideoProject && (
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                        {currentVideoProject.provider_used || 'Autonomous'}
                      </span>
                    )}
                  </div>

                  {/* Player Canvas */}
                  <div className="rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 relative aspect-video flex items-center justify-center">
                    {(selectedVideoForEdit || (currentVideoProject && currentVideoProject.final_video_url)) ? (
                      <video
                        controls
                        key={selectedVideoForEdit || (currentVideoProject && currentVideoProject.final_video_url)}
                        src={selectedVideoForEdit || (currentVideoProject && currentVideoProject.final_video_url)}
                        className="w-full h-full object-contain"
                        autoPlay
                        loop
                      />
                    ) : (
                      <div className="text-center p-8 space-y-2">
                        <div className="w-12 h-12 rounded-2xl bg-purple-950 border border-purple-800 text-purple-400 flex items-center justify-center mx-auto">
                          <Film className="w-6 h-6" />
                        </div>
                        <p className="text-xs text-slate-400">
                          {isGeneratingVideo 
                            ? "AI Video Generation & FFmpeg Assembly in progress..." 
                            : "Enter a concept prompt & click Generate to create high-definition video."}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Video Meta Badges */}
                  {currentVideoProject && (
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400 border-t border-slate-800/80 pt-3">
                      <div className="flex items-center gap-3">
                        <span>Duration: <strong className="text-white font-mono">{currentVideoProject.actual_duration_seconds || currentVideoProject.target_duration_seconds}s</strong></span>
                        <span>Ratio: <strong className="text-white font-mono">{currentVideoProject.aspect_ratio}</strong></span>
                        <span>Resolution: <strong className="text-white font-mono">{currentVideoProject.resolution}</strong></span>
                      </div>
                      <a
                        href={selectedVideoForEdit || currentVideoProject.final_video_url}
                        download
                        className="px-2.5 py-1 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center gap-1 transition-all"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download MP4</span>
                      </a>
                    </div>
                  )}

                  {/* 1-Click Video Editing Suite */}
                  {(selectedVideoForEdit || (currentVideoProject && currentVideoProject.final_video_url)) && (
                    <div className="pt-3 border-t border-slate-800 space-y-3">
                      <span className="text-[11px] font-bold uppercase text-purple-400 block">
                        Professional Video Editing Toolbox (FFmpeg)
                      </span>
                      
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        <button
                          type="button"
                          disabled={isEditingVideo}
                          onClick={() => handleEditVideoAction('reframe_aspect_ratio', { target_ratio: '9:16' })}
                          className="p-2.5 rounded-2xl bg-slate-950 border border-slate-800 hover:border-purple-500/50 hover:bg-purple-950/20 text-slate-200 flex flex-col items-center justify-center gap-1 cursor-pointer transition-all disabled:opacity-50"
                        >
                          <Maximize2 className="w-4 h-4 text-purple-400" />
                          <span className="font-semibold text-[10px] text-center">9:16 Vertical Reel</span>
                        </button>

                        <button
                          type="button"
                          disabled={isEditingVideo}
                          onClick={() => handleEditVideoAction('speed_adjust', { speed_factor: 1.5 })}
                          className="p-2.5 rounded-2xl bg-slate-950 border border-slate-800 hover:border-purple-500/50 hover:bg-purple-950/20 text-slate-200 flex flex-col items-center justify-center gap-1 cursor-pointer transition-all disabled:opacity-50"
                        >
                          <Zap className="w-4 h-4 text-amber-400" />
                          <span className="font-semibold text-[10px] text-center">1.5x Fast Forward</span>
                        </button>

                        <button
                          type="button"
                          disabled={isEditingVideo}
                          onClick={() => handleEditVideoAction('speed_adjust', { speed_factor: 0.5 })}
                          className="p-2.5 rounded-2xl bg-slate-950 border border-slate-800 hover:border-purple-500/50 hover:bg-purple-950/20 text-slate-200 flex flex-col items-center justify-center gap-1 cursor-pointer transition-all disabled:opacity-50"
                        >
                          <Clock className="w-4 h-4 text-cyan-400" />
                          <span className="font-semibold text-[10px] text-center">0.5x Slow Motion</span>
                        </button>

                        <button
                          type="button"
                          disabled={isEditingVideo}
                          onClick={() => handleEditVideoAction('watermark', { text: 'HAR Web Solutions' })}
                          className="p-2.5 rounded-2xl bg-slate-950 border border-slate-800 hover:border-purple-500/50 hover:bg-purple-950/20 text-slate-200 flex flex-col items-center justify-center gap-1 cursor-pointer transition-all disabled:opacity-50"
                        >
                          <ShieldCheck className="w-4 h-4 text-emerald-400" />
                          <span className="font-semibold text-[10px] text-center">Brand Watermark</span>
                        </button>
                      </div>

                      {isEditingVideo && (
                        <div className="text-center py-2 text-xs text-purple-300 font-mono animate-pulse">
                          Executing FFmpeg transformation & storing to HAR-PERSONAL-AI/Generated-Videos...
                        </div>
                      )}
                    </div>
                  )}

                </div>

                {/* Recent Video Productions History Strip */}
                {videoProjectsList.length > 0 && (
                  <div className="p-4 rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
                    <span className="text-[11px] font-bold uppercase text-slate-400 block">
                      Recent Video Productions ({videoProjectsList.length})
                    </span>
                    <div className="flex items-center gap-3 overflow-x-auto pb-1">
                      {videoProjectsList.map((vp, idx) => (
                        <div
                          key={idx}
                          onClick={() => {
                            setVideoPrompt(vp.user_prompt);
                            if (vp.target_duration_seconds) setVideoDuration(vp.target_duration_seconds);
                            if (vp.aspect_ratio) setVideoAspectRatio(vp.aspect_ratio);
                            if (vp.style) setVideoStyle(vp.style);
                            setCurrentVideoProject(vp);
                            setSelectedVideoForEdit(vp.final_video_url);
                          }}
                          className="relative w-36 h-24 rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 hover:border-purple-400 shrink-0 cursor-pointer transition-all p-2 flex flex-col justify-between"
                          title={vp.title || vp.user_prompt}
                        >
                          <span className="text-[10px] font-bold text-white line-clamp-2">{vp.title}</span>
                          <div className="flex items-center justify-between text-[8.5px] font-mono text-purple-300">
                            <span>{vp.target_duration_seconds}s</span>
                            <span>{vp.aspect_ratio}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              </div>

            </div>

          </div>
        )}

        {/* ============================================================== */}
        {/* VIEW 8: PROFESSIONAL CANVAS & MULTI-LAYER IMAGE STUDIO */}
        {/* ============================================================== */}
        {activeView === 'image_editor' && (
          <div className="flex-1 flex flex-col h-full bg-slate-950 overflow-hidden">
            {/* Top Studio Action Bar */}
            <div className="h-14 border-b border-slate-800 bg-slate-900/70 px-4 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-gradient-to-br from-pink-500/20 to-rose-600/20 border border-pink-500/40 text-pink-400">
                  <Edit3 className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-black text-white uppercase tracking-wider">Canvas Studio</h2>
                    <span className="px-2 py-0.5 rounded-full bg-pink-500/10 border border-pink-500/30 text-[9px] font-mono text-pink-300 font-bold">
                      Phase 8 Active
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400">Photoshop & Canva grade multi-layer creative image workspace</p>
                </div>
              </div>

              {/* Project Controls, Dimensions & Actions */}
              <div className="flex items-center gap-2">
                {/* Project Selector */}
                <select
                  value={activeImageProject?.id || ''}
                  onChange={(e) => handleSelectImageProject(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-pink-500 cursor-pointer font-medium max-w-xs truncate"
                >
                  <option value="" disabled>Select Image Project...</option>
                  {imageProjectsList.map(proj => (
                    <option key={proj.id} value={proj.id}>{proj.title} ({proj.aspect_ratio || '1:1'})</option>
                  ))}
                </select>

                {/* Aspect Ratio Switcher */}
                {activeImageProject && (
                  <div className="hidden sm:flex items-center gap-1 bg-slate-950 border border-slate-800 rounded-xl p-1 text-[10px] font-bold">
                    {['1:1', '9:16', '16:9', '4:5'].map(ar => (
                      <button
                        key={ar}
                        onClick={() => {
                          let w = 1080, h = 1080;
                          if (ar === '9:16') { w = 1080; h = 1920; }
                          else if (ar === '16:9') { w = 1920; h = 1080; }
                          else if (ar === '4:5') { w = 1080; h = 1350; }
                          setActiveImageProject({ ...activeImageProject, aspect_ratio: ar, width: w, height: h });
                          updatePersonalAIImageProject(activeImageProject.id, { aspect_ratio: ar, width: w, height: h });
                        }}
                        className={`px-2 py-0.5 rounded-lg cursor-pointer transition-colors ${
                          (activeImageProject.aspect_ratio || '1:1') === ar
                            ? 'bg-pink-500 text-white font-black'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {ar}
                      </button>
                    ))}
                  </div>
                )}

                {/* Canvas Zoom */}
                <div className="hidden md:flex items-center gap-1 bg-slate-950 border border-slate-800 rounded-xl px-2 py-1">
                  <button
                    onClick={() => setCanvasZoom(Math.max(0.4, canvasZoom - 0.1))}
                    className="p-1 text-slate-400 hover:text-white cursor-pointer"
                    title="Zoom Out"
                  >
                    <ZoomOut className="w-3.5 h-3.5" />
                  </button>
                  <span className="font-mono text-[10px] font-bold text-slate-300 w-10 text-center">
                    {Math.round(canvasZoom * 100)}%
                  </span>
                  <button
                    onClick={() => setCanvasZoom(Math.min(2.0, canvasZoom + 0.1))}
                    className="p-1 text-slate-400 hover:text-white cursor-pointer"
                    title="Zoom In"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  onClick={handleSaveActiveImageProject}
                  disabled={!activeImageProject}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center gap-1.5 cursor-pointer border border-slate-700 transition-colors"
                  title="Save Layer State"
                >
                  <span>Save</span>
                </button>

                <button
                  onClick={handleExportImageComposite}
                  disabled={!activeImageProject || isExportingImage}
                  className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-pink-500 to-rose-600 hover:brightness-110 text-white font-black text-xs flex items-center gap-1.5 cursor-pointer shadow-md shadow-pink-500/20 transition-all disabled:opacity-40"
                  title="Export Composite Canvas (PNG / JPG / WebP)"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{isExportingImage ? "Rendering..." : "Export"}</span>
                </button>
              </div>
            </div>

            {/* Main Canvas Studio Body */}
            {activeImageProject ? (
              <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
                {/* 1. Left Tools & Adjustments Panel */}
                <div className="w-full lg:w-72 border-b lg:border-b-0 lg:border-r border-slate-800 bg-slate-900/50 flex flex-col shrink-0 overflow-hidden">
                  {/* Tool Category Tabs */}
                  <div className="flex border-b border-slate-800 bg-slate-950/60 p-1.5 gap-1 shrink-0">
                    {[
                      { id: 'select', label: 'Transform', icon: Move },
                      { id: 'magic_ai', label: 'AI Magic', icon: Sparkles },
                      { id: 'filters', label: 'Filters', icon: Palette },
                      { id: 'adjust', label: 'Tune', icon: Sliders },
                      { id: 'add', label: 'Add', icon: Plus }
                    ].map(tab => (
                      <button
                        key={tab.id}
                        onClick={() => setEditorCanvasTool(tab.id)}
                        className={`flex-1 py-1.5 px-1 rounded-xl text-[10px] font-bold flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-all ${
                          editorCanvasTool === tab.id
                            ? 'bg-gradient-to-r from-pink-500 to-rose-600 text-white shadow-md shadow-pink-500/20 font-black'
                            : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                        }`}
                      >
                        <tab.icon className="w-3.5 h-3.5" />
                        <span>{tab.label}</span>
                      </button>
                    ))}
                  </div>

                  {/* Tool Configuration Panel Body */}
                  <div className="flex-1 overflow-y-auto p-3 space-y-3">
                    {/* Mode A: AI Magic Operations */}
                    {editorCanvasTool === 'magic_ai' && (
                      <div className="space-y-3">
                        <div className="p-2.5 rounded-2xl bg-pink-500/10 border border-pink-500/30 text-xs space-y-1">
                          <span className="font-bold text-pink-300 uppercase text-[10px]">Creative AI Magic</span>
                          <p className="text-[11px] text-slate-300 leading-relaxed">
                            Transform the selected layer with specialized creative processors. Zero creative tokens consumed on Gemini / Groq Brain keys.
                          </p>
                        </div>

                        <div className="space-y-2">
                          {/* 1-Click Background Removal */}
                          <button
                            onClick={() => handleExecuteAITransform('remove_background')}
                            disabled={!selectedLayerId || isTransformingImageLayer}
                            className="w-full py-2 px-3 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-200 border border-slate-800 hover:border-pink-500/40 text-xs font-bold flex items-center justify-between cursor-pointer transition-all disabled:opacity-40"
                          >
                            <span className="flex items-center gap-2">
                              <Sparkles className="w-3.5 h-3.5 text-pink-400" />
                              <span>1-Click Remove Background</span>
                            </span>
                            <span className="text-[9px] font-mono text-emerald-400 font-bold bg-emerald-500/10 px-1.5 py-0.5 rounded">PNG Alpha</span>
                          </button>

                          {/* 4x Super-Resolution Upscale */}
                          <button
                            onClick={() => handleExecuteAITransform('upscale', { scale_factor: 4.0 })}
                            disabled={!selectedLayerId || isTransformingImageLayer}
                            className="w-full py-2 px-3 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-200 border border-slate-800 hover:border-pink-500/40 text-xs font-bold flex items-center justify-between cursor-pointer transition-all disabled:opacity-40"
                          >
                            <span className="flex items-center gap-2">
                              <Maximize2 className="w-3.5 h-3.5 text-cyan-400" />
                              <span>4x Super-Resolution Upscale</span>
                            </span>
                            <span className="text-[9px] font-mono text-cyan-400 font-bold bg-cyan-500/10 px-1.5 py-0.5 rounded">Lanczos UHD</span>
                          </button>

                          {/* 2x Crisp Upscale */}
                          <button
                            onClick={() => handleExecuteAITransform('upscale', { scale_factor: 2.0 })}
                            disabled={!selectedLayerId || isTransformingImageLayer}
                            className="w-full py-2 px-3 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-200 border border-slate-800 hover:border-pink-500/40 text-xs font-bold flex items-center justify-between cursor-pointer transition-all disabled:opacity-40"
                          >
                            <span className="flex items-center gap-2">
                              <ZoomIn className="w-3.5 h-3.5 text-purple-400" />
                              <span>2x Crisp Detail Sharpen</span>
                            </span>
                            <span className="text-[9px] font-mono text-purple-400 font-bold bg-purple-500/10 px-1.5 py-0.5 rounded">2x Res</span>
                          </button>

                          {/* Auto Lighting & Color Pop */}
                          <button
                            onClick={() => handleExecuteAITransform('enhance')}
                            disabled={!selectedLayerId || isTransformingImageLayer}
                            className="w-full py-2 px-3 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-200 border border-slate-800 hover:border-pink-500/40 text-xs font-bold flex items-center justify-between cursor-pointer transition-all disabled:opacity-40"
                          >
                            <span className="flex items-center gap-2">
                              <SunMedium className="w-3.5 h-3.5 text-amber-400" />
                              <span>Auto Lighting & Vibrance Pop</span>
                            </span>
                            <span className="text-[9px] font-mono text-amber-400 font-bold bg-amber-500/10 px-1.5 py-0.5 rounded">Auto HDR</span>
                          </button>

                          {/* Generative Outpainting Expand */}
                          <button
                            onClick={() => handleExecuteAITransform('generative_expand', { target_aspect: '16:9' })}
                            disabled={!selectedLayerId || isTransformingImageLayer}
                            className="w-full py-2 px-3 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-200 border border-slate-800 hover:border-pink-500/40 text-xs font-bold flex items-center justify-between cursor-pointer transition-all disabled:opacity-40"
                          >
                            <span className="flex items-center gap-2">
                              <Crop className="w-3.5 h-3.5 text-emerald-400" />
                              <span>Generative Outpaint (16:9)</span>
                            </span>
                            <span className="text-[9px] font-mono text-emerald-400 font-bold bg-emerald-500/10 px-1.5 py-0.5 rounded">Expand</span>
                          </button>
                        </div>

                        {/* Magic Inpaint Prompt Form */}
                        <div className="pt-2 border-t border-slate-800 space-y-2">
                          <label className="text-[10px] text-slate-400 uppercase font-bold block">Magic Object Inpainting</label>
                          <input
                            type="text"
                            value={imageAIPrompt}
                            onChange={(e) => setImageAIPrompt(e.target.value)}
                            placeholder="Prompt: 'Remove microphone', 'Add neon sign'..."
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-pink-500 font-medium"
                          />
                          <button
                            onClick={() => handleExecuteAITransform('inpaint')}
                            disabled={!imageAIPrompt.trim() || isTransformingImageLayer}
                            className="w-full py-1.5 rounded-xl bg-gradient-to-r from-pink-500 to-rose-600 hover:brightness-110 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40"
                          >
                            <Wand2 className="w-3.5 h-3.5" />
                            <span>Execute Magic Inpaint</span>
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Mode B: Color Grading & Filters */}
                    {editorCanvasTool === 'filters' && (
                      <div className="space-y-3">
                        <span className="text-[10px] text-slate-400 uppercase font-bold block">Hollywood Color Grades</span>
                        <div className="grid grid-cols-2 gap-2">
                          {[
                            { id: 'teal_orange', label: 'Teal & Orange', color: 'from-cyan-500 to-orange-500' },
                            { id: 'cyberpunk', label: 'Cyberpunk Neon', color: 'from-pink-500 to-blue-600' },
                            { id: 'film_noir', label: 'Film Noir B&W', color: 'from-slate-400 to-slate-900' },
                            { id: 'vintage_35mm', label: 'Vintage 35mm', color: 'from-amber-700 to-yellow-200' },
                            { id: 'warm_sunset', label: 'Warm Sunset', color: 'from-amber-500 to-rose-600' },
                            { id: 'hdr_pop', label: 'HDR Dynamic Pop', color: 'from-emerald-400 to-cyan-500' }
                          ].map(f => (
                            <button
                              key={f.id}
                              onClick={() => {
                                setImageAIFilter(f.id);
                                handleExecuteAITransform('filter', { filter_name: f.id });
                              }}
                              disabled={!selectedLayerId || isTransformingImageLayer}
                              className="p-3 rounded-2xl bg-slate-950 border border-slate-800 hover:border-pink-500/50 flex flex-col items-center justify-center gap-2 cursor-pointer transition-all group disabled:opacity-40"
                            >
                              <div className={`w-8 h-8 rounded-full bg-gradient-to-tr ${f.color} shadow-md group-hover:scale-110 transition-transform`} />
                              <span className="text-[10px] text-slate-300 font-bold text-center">{f.label}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Mode C: Manual Adjustments & Transforms */}
                    {(editorCanvasTool === 'adjust' || editorCanvasTool === 'select') && (
                      <div className="space-y-3">
                        {(() => {
                          const layer = (activeImageProject.layers || []).find(l => l.id === selectedLayerId);
                          if (!layer) {
                            return (
                              <div className="text-center py-8 text-xs text-slate-500">
                                Select a layer on the canvas or layer list to tweak position, scale, and color grading.
                              </div>
                            );
                          }

                          const adjs = layer.adjustments || {};

                          return (
                            <div className="space-y-3 text-xs">
                              <div className="flex items-center justify-between pb-1 border-b border-slate-800">
                                <span className="font-bold text-white uppercase text-[10px]">Layer: {layer.name}</span>
                                <span className="font-mono text-pink-400 text-[10px] font-bold">{layer.type}</span>
                              </div>

                              {/* Scale */}
                              <div>
                                <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                                  <span>Scale</span>
                                  <span className="font-mono text-cyan-400 font-bold">{layer.scale || 1.0}x</span>
                                </div>
                                <input
                                  type="range"
                                  min="0.2"
                                  max="3.0"
                                  step="0.05"
                                  value={layer.scale || 1.0}
                                  onChange={(e) => handleUpdateLayerProperty(layer.id, 'scale', parseFloat(e.target.value))}
                                  className="w-full accent-pink-500 cursor-pointer"
                                />
                              </div>

                              {/* Rotation */}
                              <div>
                                <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                                  <span>Rotation</span>
                                  <span className="font-mono text-cyan-400 font-bold">{layer.rotation || 0}°</span>
                                </div>
                                <input
                                  type="range"
                                  min="-180"
                                  max="180"
                                  step="5"
                                  value={layer.rotation || 0}
                                  onChange={(e) => handleUpdateLayerProperty(layer.id, 'rotation', parseInt(e.target.value))}
                                  className="w-full accent-pink-500 cursor-pointer"
                                />
                              </div>

                              {/* Opacity */}
                              <div>
                                <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                                  <span>Opacity</span>
                                  <span className="font-mono text-cyan-400 font-bold">{Math.round((layer.opacity ?? 1.0) * 100)}%</span>
                                </div>
                                <input
                                  type="range"
                                  min="0.0"
                                  max="1.0"
                                  step="0.05"
                                  value={layer.opacity ?? 1.0}
                                  onChange={(e) => handleUpdateLayerProperty(layer.id, 'opacity', parseFloat(e.target.value))}
                                  className="w-full accent-pink-500 cursor-pointer"
                                />
                              </div>

                              {/* Brightness */}
                              <div>
                                <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                                  <span>Brightness</span>
                                  <span className="font-mono text-cyan-400 font-bold">{Math.round((adjs.brightness ?? 1.0) * 100)}%</span>
                                </div>
                                <input
                                  type="range"
                                  min="0.2"
                                  max="2.0"
                                  step="0.05"
                                  value={adjs.brightness ?? 1.0}
                                  onChange={(e) => handleUpdateLayerAdjustment(layer.id, 'brightness', parseFloat(e.target.value))}
                                  className="w-full accent-pink-500 cursor-pointer"
                                />
                              </div>

                              {/* Contrast */}
                              <div>
                                <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                                  <span>Contrast</span>
                                  <span className="font-mono text-cyan-400 font-bold">{Math.round((adjs.contrast ?? 1.0) * 100)}%</span>
                                </div>
                                <input
                                  type="range"
                                  min="0.2"
                                  max="2.0"
                                  step="0.05"
                                  value={adjs.contrast ?? 1.0}
                                  onChange={(e) => handleUpdateLayerAdjustment(layer.id, 'contrast', parseFloat(e.target.value))}
                                  className="w-full accent-pink-500 cursor-pointer"
                                />
                              </div>

                              {/* Saturation */}
                              <div>
                                <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                                  <span>Saturation</span>
                                  <span className="font-mono text-cyan-400 font-bold">{Math.round((adjs.saturation ?? 1.0) * 100)}%</span>
                                </div>
                                <input
                                  type="range"
                                  min="0.0"
                                  max="2.5"
                                  step="0.05"
                                  value={adjs.saturation ?? 1.0}
                                  onChange={(e) => handleUpdateLayerAdjustment(layer.id, 'saturation', parseFloat(e.target.value))}
                                  className="w-full accent-pink-500 cursor-pointer"
                                />
                              </div>

                              {/* Sharpen */}
                              <div>
                                <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                                  <span>Sharpness</span>
                                  <span className="font-mono text-cyan-400 font-bold">+{Math.round((adjs.sharpen ?? 0) * 100)}%</span>
                                </div>
                                <input
                                  type="range"
                                  min="0.0"
                                  max="2.0"
                                  step="0.1"
                                  value={adjs.sharpen ?? 0}
                                  onChange={(e) => handleUpdateLayerAdjustment(layer.id, 'sharpen', parseFloat(e.target.value))}
                                  className="w-full accent-pink-500 cursor-pointer"
                                />
                              </div>

                              {/* Blur */}
                              <div>
                                <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                                  <span>Blur Radius</span>
                                  <span className="font-mono text-cyan-400 font-bold">{adjs.blur ?? 0}px</span>
                                </div>
                                <input
                                  type="range"
                                  min="0"
                                  max="20"
                                  step="1"
                                  value={adjs.blur ?? 0}
                                  onChange={(e) => handleUpdateLayerAdjustment(layer.id, 'blur', parseInt(e.target.value))}
                                  className="w-full accent-pink-500 cursor-pointer"
                                />
                              </div>

                              {/* Delete Layer button */}
                              <div className="pt-2 border-t border-slate-800">
                                <button
                                  onClick={handleDeleteSelectedLayer}
                                  className="w-full py-1.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>Delete Layer</span>
                                </button>
                              </div>
                            </div>
                          );
                        })()}
                      </div>
                    )}

                    {/* Mode D: Add Elements (Text, Image Assets) */}
                    {editorCanvasTool === 'add' && (
                      <div className="space-y-3">
                        <span className="text-[10px] text-slate-400 uppercase font-bold block">Add Creative Layers</span>
                        
                        <button
                          onClick={handleAddTextLayer}
                          className="w-full py-2.5 px-3 rounded-2xl bg-slate-950 hover:bg-slate-800 text-slate-200 border border-slate-800 hover:border-pink-500/40 text-xs font-bold flex items-center gap-2 cursor-pointer transition-all"
                        >
                          <Type className="w-4 h-4 text-cyan-400" />
                          <span>+ Add Text / Typography Layer</span>
                        </button>

                        <div className="pt-2 border-t border-slate-800 space-y-1.5">
                          <span className="text-[10px] text-slate-400 uppercase font-bold block">From Media Library</span>
                          <div className="grid grid-cols-3 gap-1.5 max-h-48 overflow-y-auto pr-1">
                            {libraryFiles.filter(f => f.file_type === 'image').slice(0, 9).map(file => (
                              <button
                                key={file.id}
                                onClick={() => handleAddImageLayer(file.preview_url || file.file_path, file.filename)}
                                className="h-16 rounded-xl overflow-hidden border border-slate-800 hover:border-pink-500 relative group cursor-pointer"
                              >
                                <img src={file.preview_url || file.file_path} alt="" className="w-full h-full object-cover" />
                                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                                  <Plus className="w-4 h-4 text-white" />
                                </div>
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* 2. Center Interactive Canvas Viewport */}
                <div className="flex-1 flex flex-col bg-slate-950 overflow-hidden relative select-none">
                  <div className="flex-1 flex items-center justify-center p-6 overflow-auto">
                    {/* Master Canvas with Checkered Transparency */}
                    <div
                      style={{
                        transform: `scale(${canvasZoom})`,
                        transformOrigin: 'center center',
                        width: `${Math.min(activeImageProject.width || 1080, 720)}px`,
                        height: `${Math.min(activeImageProject.height || 1080, 720)}px`,
                        backgroundColor: activeImageProject.background_color || '#0f172a'
                      }}
                      className="relative rounded-2xl shadow-2xl border-2 border-slate-700/60 overflow-hidden transition-transform duration-100"
                    >
                      {/* Render Layer Stack */}
                      {(activeImageProject.layers || []).map((layer) => {
                        if (!layer.visible) return null;
                        const isSelected = layer.id === selectedLayerId;
                        const adjs = layer.adjustments || {};

                        const filterStyle = [
                          adjs.brightness !== undefined ? `brightness(${adjs.brightness})` : '',
                          adjs.contrast !== undefined ? `contrast(${adjs.contrast})` : '',
                          adjs.saturation !== undefined ? `saturate(${adjs.saturation})` : '',
                          adjs.blur ? `blur(${adjs.blur}px)` : ''
                        ].filter(Boolean).join(' ') || 'none';

                        if (layer.type === 'background') {
                          return (
                            <div
                              key={layer.id}
                              style={{ backgroundColor: layer.color || activeImageProject.background_color }}
                              className="absolute inset-0 pointer-events-none"
                            />
                          );
                        }

                        if (layer.type === 'image' && layer.src_url) {
                          return (
                            <div
                              key={layer.id}
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedLayerId(layer.id);
                              }}
                              style={{
                                left: `${layer.x || 0}px`,
                                top: `${layer.y || 0}px`,
                                width: `${layer.width || 400}px`,
                                height: `${layer.height || 400}px`,
                                transform: `rotate(${layer.rotation || 0}deg) scale(${layer.scale || 1.0})`,
                                opacity: layer.opacity ?? 1.0,
                                filter: filterStyle,
                                zIndex: layer.z_index || 1
                              }}
                              className={`absolute cursor-pointer transition-shadow ${
                                isSelected ? 'ring-2 ring-pink-500 shadow-xl' : 'hover:ring-1 hover:ring-white/40'
                              }`}
                            >
                              <img
                                src={layer.src_url}
                                alt=""
                                className="w-full h-full object-contain pointer-events-none"
                              />
                            </div>
                          );
                        }

                        if (layer.type === 'text') {
                          return (
                            <div
                              key={layer.id}
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedLayerId(layer.id);
                              }}
                              style={{
                                left: `${layer.x || 50}px`,
                                top: `${layer.y || 50}px`,
                                transform: `rotate(${layer.rotation || 0}deg) scale(${layer.scale || 1.0})`,
                                opacity: layer.opacity ?? 1.0,
                                zIndex: layer.z_index || 2
                              }}
                              className={`absolute cursor-pointer p-2 transition-all ${
                                isSelected ? 'ring-2 ring-pink-500 rounded-xl bg-black/40' : 'hover:ring-1 hover:ring-white/40'
                              }`}
                            >
                              <span
                                style={{
                                  fontSize: `${layer.font_size || 48}px`,
                                  color: layer.fill_color || '#ffffff'
                                }}
                                className="font-black tracking-tight uppercase whitespace-pre drop-shadow-md"
                              >
                                {layer.text_content || 'Text Layer'}
                              </span>
                            </div>
                          );
                        }

                        return null;
                      })}
                    </div>
                  </div>

                  {/* Canvas Info Ribbon */}
                  <div className="h-8 border-t border-slate-800 bg-slate-950/80 px-4 flex items-center justify-between text-[10px] text-slate-400 font-mono shrink-0">
                    <div className="flex items-center gap-3">
                      <span>Canvas: {activeImageProject.width}x{activeImageProject.height}px</span>
                      <span>Aspect: {activeImageProject.aspect_ratio || '1:1'}</span>
                      <span>Layers: {activeImageProject.layers?.length || 0}</span>
                    </div>
                    <span className="text-pink-400 font-bold">
                      {isTransformingImageLayer ? "Processing AI Transform..." : "Ready"}
                    </span>
                  </div>
                </div>

                {/* 3. Right Layer Stack & AI Copilot Panel */}
                <div className="w-full lg:w-80 border-t lg:border-t-0 lg:border-l border-slate-800 bg-slate-900/40 flex flex-col shrink-0 overflow-hidden">
                  {/* Layer Header */}
                  <div className="p-3 border-b border-slate-800 bg-slate-950/70 flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-2">
                      <Layers className="w-4 h-4 text-pink-400" />
                      <span className="text-xs font-black text-white uppercase tracking-wider">Layers Stack</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={handleAddTextLayer}
                        className="px-2 py-0.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-bold cursor-pointer"
                        title="Add Text Layer"
                      >
                        + Text
                      </button>
                    </div>
                  </div>

                  {/* Layers List */}
                  <div className="flex-1 overflow-y-auto p-2.5 space-y-1.5">
                    {([...(activeImageProject.layers || [])].reverse()).map((layer) => {
                      const isSelected = layer.id === selectedLayerId;
                      return (
                        <div
                          key={layer.id}
                          onClick={() => setSelectedLayerId(layer.id)}
                          className={`p-2 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-2 ${
                            isSelected
                              ? 'bg-pink-500/15 border-pink-500/50 shadow-md shadow-pink-500/10'
                              : 'bg-slate-950/70 border-slate-800/80 hover:border-slate-700'
                          }`}
                        >
                          <div className="flex items-center gap-2 truncate">
                            {/* Visibility toggle */}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleUpdateLayerProperty(layer.id, 'visible', !layer.visible);
                              }}
                              className="text-slate-400 hover:text-white cursor-pointer"
                            >
                              {layer.visible ? <Eye className="w-3.5 h-3.5 text-pink-400" /> : <Eye className="w-3.5 h-3.5 opacity-30" />}
                            </button>

                            {/* Layer Type Icon */}
                            {layer.type === 'image' && <ImageIcon className="w-3.5 h-3.5 text-cyan-400 shrink-0" />}
                            {layer.type === 'text' && <Type className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
                            {layer.type === 'background' && <Square className="w-3.5 h-3.5 text-slate-500 shrink-0" />}

                            <span className="text-xs font-medium text-slate-200 truncate">
                              {layer.name}
                            </span>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            {/* Reorder up / down */}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleReorderLayer(layer.id, 'up');
                              }}
                              className="p-1 text-slate-500 hover:text-white cursor-pointer"
                              title="Bring Layer Forward"
                            >
                              ▲
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleReorderLayer(layer.id, 'down');
                              }}
                              className="p-1 text-slate-500 hover:text-white cursor-pointer"
                              title="Send Layer Backward"
                            >
                              ▼
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* AI Image Copilot Prompt Box */}
                  <div className="p-3 bg-slate-950 border-t border-slate-800 shrink-0 space-y-2">
                    <div className="flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-pink-400" />
                      <span className="text-[11px] font-bold text-white uppercase">AI Image Copilot</span>
                    </div>

                    {/* Quick Action Chips */}
                    <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pb-1">
                      {[
                        { label: '✨ Remove BG', action: () => handleExecuteAITransform('remove_background') },
                        { label: '🎬 Teal & Orange', action: () => handleExecuteAITransform('filter', { filter_name: 'teal_orange' }) },
                        { label: '🔍 4x Upscale', action: () => handleExecuteAITransform('upscale', { scale_factor: 4.0 }) },
                        { label: '🌟 Auto Pop', action: () => handleExecuteAITransform('enhance') }
                      ].map((chip, idx) => (
                        <button
                          key={idx}
                          onClick={chip.action}
                          disabled={!selectedLayerId || isTransformingImageLayer}
                          className="px-2 py-0.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-pink-500/40 text-[9px] text-slate-300 font-medium whitespace-nowrap cursor-pointer transition-all disabled:opacity-40 shrink-0"
                        >
                          {chip.label}
                        </button>
                      ))}
                    </div>

                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (imageAIPrompt.trim()) handleExecuteAITransform('inpaint');
                      }}
                      className="flex items-center gap-1.5"
                    >
                      <input
                        type="text"
                        value={imageAIPrompt}
                        onChange={(e) => setImageAIPrompt(e.target.value)}
                        placeholder="Tell AI: 'Remove background', 'Apply HDR'..."
                        disabled={isTransformingImageLayer}
                        className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-pink-500 font-medium"
                      />
                      <button
                        type="submit"
                        disabled={!imageAIPrompt.trim() || isTransformingImageLayer}
                        className="p-2 rounded-xl bg-gradient-to-r from-pink-500 to-rose-600 hover:brightness-110 text-white font-black cursor-pointer disabled:opacity-40 transition-all shadow-md shadow-pink-500/20"
                      >
                        <Wand2 className="w-3.5 h-3.5" />
                      </button>
                    </form>
                    <p className="text-[9px] text-slate-500 text-center font-mono">
                      Gemini/Groq Brain plans & reasons. Specialized creative engines render.
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
                <div className="p-4 rounded-3xl bg-pink-500/10 border border-pink-500/30 text-pink-400 shadow-xl shadow-pink-500/10">
                  <Edit3 className="w-12 h-12" />
                </div>
                <div className="max-w-md space-y-2">
                  <h3 className="text-base font-black text-white uppercase tracking-wider">No Active Canvas Project</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Create a new multi-layer design project or select an existing one to launch the Phase 8 Image Studio.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleCreateNewImageProject('1:1')}
                    className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-pink-500 to-rose-600 hover:brightness-110 text-white font-black text-xs flex items-center gap-2 shadow-lg shadow-pink-500/20 cursor-pointer transition-all"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Create 1:1 Square</span>
                  </button>
                  <button
                    onClick={() => handleCreateNewImageProject('9:16')}
                    className="px-5 py-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 text-xs font-bold flex items-center gap-2 cursor-pointer transition-all"
                  >
                    <Crop className="w-4 h-4" />
                    <span>Create 9:16 Story</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ============================================================== */}
        {/* VIEW 9: UNIVERSAL FILE CREATOR (PHASE 9) */}
        {/* ============================================================== */}
        {activeView === 'file_creator' && (
          <div className="flex-1 flex flex-col h-full bg-slate-950 overflow-hidden">
            {/* Top Action Bar */}
            <div className="h-14 border-b border-slate-800 bg-slate-900/70 px-4 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-gradient-to-br from-blue-500/20 to-indigo-600/20 border border-blue-500/40 text-blue-400">
                  <FolderGit2 className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-black text-white uppercase tracking-wider">Universal File Creator</h2>
                    <span className="px-2 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/30 text-[9px] font-mono text-blue-300 font-bold">
                      Phase 9 Active
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400">AI-engineered business documents, pitch decks, spreadsheets & code</p>
                </div>
              </div>

              {/* Header Quick Actions */}
              <div className="flex items-center gap-2">
                {/* New File Dropdown / Buttons */}
                <div className="flex items-center gap-1 bg-slate-950 border border-slate-800 rounded-xl p-1 text-[10px] font-bold">
                  <button
                    onClick={() => handleCreateNewCreatorFile('document', 'pdf')}
                    className="px-2.5 py-1 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/60 cursor-pointer flex items-center gap-1 transition-all"
                    title="Create Document (PDF / DOCX)"
                  >
                    <FileText className="w-3 h-3 text-blue-400" />
                    <span className="hidden sm:inline">+ Doc</span>
                  </button>
                  <button
                    onClick={() => handleCreateNewCreatorFile('presentation', 'pptx_slides')}
                    className="px-2.5 py-1 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/60 cursor-pointer flex items-center gap-1 transition-all"
                    title="Create Slide Deck"
                  >
                    <Clapperboard className="w-3 h-3 text-purple-400" />
                    <span className="hidden sm:inline">+ Deck</span>
                  </button>
                  <button
                    onClick={() => handleCreateNewCreatorFile('spreadsheet', 'xlsx')}
                    className="px-2.5 py-1 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/60 cursor-pointer flex items-center gap-1 transition-all"
                    title="Create Spreadsheet (XLSX / CSV)"
                  >
                    <FileSpreadsheet className="w-3 h-3 text-emerald-400" />
                    <span className="hidden sm:inline">+ Sheet</span>
                  </button>
                  <button
                    onClick={() => handleCreateNewCreatorFile('code', 'python')}
                    className="px-2.5 py-1 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/60 cursor-pointer flex items-center gap-1 transition-all"
                    title="Create Code Script"
                  >
                    <FileCode className="w-3 h-3 text-amber-400" />
                    <span className="hidden sm:inline">+ Code</span>
                  </button>
                </div>

                {/* Save button */}
                {activeCreatorFile && (
                  <button
                    onClick={handleSaveCreatorFile}
                    disabled={isSavingCreatorFile}
                    className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-all disabled:opacity-40"
                    title="Save changes"
                  >
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{isSavingCreatorFile ? "Saving..." : "Save"}</span>
                  </button>
                )}

                {/* Export & Google Drive Sync Button */}
                {activeCreatorFile && (
                  <button
                    onClick={handleExportCreatorFile}
                    disabled={creatorIsExporting}
                    className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:brightness-110 text-white font-black text-xs flex items-center gap-1.5 cursor-pointer shadow-md shadow-blue-500/20 transition-all disabled:opacity-40"
                    title="Export & Sync to Google Drive (Documents/)"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{creatorIsExporting ? "Rendering..." : "Export & Sync"}</span>
                  </button>
                )}
              </div>
            </div>

            {/* Main Workspace Body */}
            <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
              {/* 1. Left Library & Templates Drawer */}
              <div className="w-full lg:w-80 border-b lg:border-b-0 lg:border-r border-slate-800 bg-slate-900/50 flex flex-col shrink-0 overflow-hidden">
                {/* Search & Category Filter */}
                <div className="p-3 border-b border-slate-800 space-y-2">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Search files & templates..."
                      value={creatorSearchQuery}
                      onChange={(e) => setCreatorSearchQuery(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-8 pr-2.5 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 font-medium"
                    />
                  </div>

                  <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pb-0.5">
                    {[
                      { id: 'all', label: 'All' },
                      { id: 'document', label: 'Docs' },
                      { id: 'presentation', label: 'Decks' },
                      { id: 'spreadsheet', label: 'Sheets' },
                      { id: 'code', label: 'Code' }
                    ].map(tab => (
                      <button
                        key={tab.id}
                        onClick={() => {
                          setCreatorFilterType(tab.id);
                          loadCreatorFiles(tab.id);
                        }}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-bold cursor-pointer transition-colors whitespace-nowrap ${
                          creatorFilterType === tab.id
                            ? 'bg-blue-500 text-white shadow-sm'
                            : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Files List */}
                <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
                  <span className="text-[10px] text-slate-400 uppercase font-bold px-1 block mb-1">
                    Active Files ({creatorFilesList.filter(f => !creatorSearchQuery || f.title.toLowerCase().includes(creatorSearchQuery.toLowerCase())).length})
                  </span>

                  {creatorFilesList
                    .filter(f => !creatorSearchQuery || f.title.toLowerCase().includes(creatorSearchQuery.toLowerCase()))
                    .map(file => {
                      const isSelected = activeCreatorFile?.id === file.id;
                      return (
                        <div
                          key={file.id}
                          onClick={() => handleSelectCreatorFile(file.id)}
                          className={`group p-2.5 rounded-2xl border text-xs cursor-pointer transition-all flex items-start gap-2.5 ${
                            isSelected
                              ? 'bg-blue-500/10 border-blue-500/40 text-blue-200 shadow-md shadow-blue-500/5'
                              : 'bg-slate-950/80 border-slate-800/80 hover:border-slate-700 text-slate-300'
                          }`}
                        >
                          <div className={`p-2 rounded-xl shrink-0 ${
                            file.file_type === 'document' ? 'bg-blue-500/20 text-blue-400' :
                            file.file_type === 'presentation' ? 'bg-purple-500/20 text-purple-400' :
                            file.file_type === 'spreadsheet' ? 'bg-emerald-500/20 text-emerald-400' :
                            'bg-amber-500/20 text-amber-400'
                          }`}>
                            {file.file_type === 'document' ? <FileText className="w-4 h-4" /> :
                             file.file_type === 'presentation' ? <Clapperboard className="w-4 h-4" /> :
                             file.file_type === 'spreadsheet' ? <FileSpreadsheet className="w-4 h-4" /> :
                             <FileCode className="w-4 h-4" />}
                          </div>

                          <div className="flex-1 min-w-0">
                            <p className="font-bold text-[11.5px] truncate text-white">{file.title}</p>
                            <div className="flex items-center gap-1.5 mt-0.5 text-[9.5px] text-slate-400 font-mono">
                              <span className="uppercase font-bold text-blue-400">{file.format || file.file_type}</span>
                              <span>•</span>
                              {file.file_type === 'document' && <span>{file.word_count || 0} words</span>}
                              {file.file_type === 'presentation' && <span>{file.slides_count || 0} slides</span>}
                              {file.file_type === 'spreadsheet' && <span>{file.rows_count || 0} rows</span>}
                              {file.file_type === 'code' && <span>Script</span>}
                            </div>
                          </div>

                          <button
                            onClick={(e) => handleDeleteCreatorFile(file.id, e)}
                            className="p-1 rounded-lg hover:bg-rose-500/20 text-slate-500 hover:text-rose-400 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                            title="Delete file"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      );
                    })}

                  {creatorFilesList.length === 0 && (
                    <div className="text-center py-8 text-slate-500 text-xs">
                      No files created yet. Select a template below or ask the AI Brain!
                    </div>
                  )}

                  {/* Curated Preset Templates Header & Drawer */}
                  <div className="pt-4 border-t border-slate-800 space-y-2">
                    <span className="text-[10px] text-slate-400 uppercase font-bold px-1 block">
                      Curated Executive Templates
                    </span>
                    <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                      {(creatorTemplatesList || []).map(tpl => (
                        <div
                          key={tpl.id}
                          onClick={() => handleApplyCreatorTemplate(tpl)}
                          className={`p-2 rounded-xl border text-[11px] cursor-pointer transition-all ${
                            creatorSelectedTemplate === tpl.id
                              ? 'bg-indigo-500/15 border-indigo-500/50 text-indigo-300'
                              : 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700 text-slate-300'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-bold truncate text-white">{tpl.title}</span>
                            <span className="text-[8.5px] font-mono px-1.5 py-0.2 rounded bg-slate-800 text-blue-300 uppercase shrink-0">
                              {tpl.file_type}
                            </span>
                          </div>
                          <p className="text-[9.5px] text-slate-400 line-clamp-2 mt-0.5">{tpl.description}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* 2. Center Dynamic Active Canvas / Editor */}
              <div className="flex-1 flex flex-col bg-slate-950 overflow-hidden relative">
                {activeCreatorFile ? (
                  <div className="flex-1 flex flex-col h-full overflow-hidden">
                    {/* File Info & Switcher Bar */}
                    <div className="h-12 border-b border-slate-800 bg-slate-900/40 px-4 flex items-center justify-between shrink-0">
                      <div className="flex items-center gap-3 flex-1 min-w-0 pr-4">
                        <input
                          type="text"
                          value={activeCreatorFile.title}
                          onChange={(e) => setActiveCreatorFile({ ...activeCreatorFile, title: e.target.value })}
                          className="bg-transparent border-b border-transparent hover:border-slate-700 focus:border-blue-500 text-sm font-bold text-white focus:outline-none px-1 py-0.5 truncate max-w-md"
                        />
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-slate-300 uppercase">
                          {activeCreatorFile.format || activeCreatorFile.file_type}
                        </span>
                        {activeCreatorFile.ai_model_used && (
                          <span className="hidden md:inline text-[9.5px] font-mono text-slate-500">
                            Brain: {activeCreatorFile.ai_model_used}
                          </span>
                        )}
                      </div>

                      {/* View/Edit Modes Toggle for Documents */}
                      {activeCreatorFile.file_type === 'document' && (
                        <div className="flex items-center gap-1 bg-slate-950 border border-slate-800 rounded-xl p-0.5 text-[10px] font-bold">
                          <button
                            onClick={() => setCreatorActiveTab('editor')}
                            className={`px-3 py-1 rounded-lg cursor-pointer transition-colors ${
                              creatorActiveTab === 'editor' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                            }`}
                          >
                            Markdown Editor
                          </button>
                          <button
                            onClick={() => setCreatorActiveTab('preview')}
                            className={`px-3 py-1 rounded-lg cursor-pointer transition-colors ${
                              creatorActiveTab === 'preview' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                            }`}
                          >
                            Executive Preview
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Content Display based on File Type */}
                    <div className="flex-1 overflow-auto p-4 sm:p-6 bg-slate-950">
                      {/* A. Document View */}
                      {activeCreatorFile.file_type === 'document' && (
                        creatorActiveTab === 'editor' ? (
                          <textarea
                            value={activeCreatorFile.content || ''}
                            onChange={(e) => setActiveCreatorFile({ ...activeCreatorFile, content: e.target.value })}
                            placeholder="Write markdown or document text here..."
                            className="w-full h-full bg-slate-900 border border-slate-800 rounded-2xl p-5 text-sm text-slate-200 font-mono leading-relaxed focus:outline-none focus:border-blue-500 resize-none shadow-inner"
                          />
                        ) : (
                          <div className="max-w-4xl mx-auto bg-slate-900/90 border border-slate-800 rounded-3xl p-8 sm:p-12 shadow-2xl space-y-6 text-slate-200">
                            <div className="border-b border-slate-800 pb-4">
                              <div className="flex justify-between items-start">
                                <div>
                                  <h1 className="text-2xl font-black text-white">{activeCreatorFile.title}</h1>
                                  <p className="text-xs text-blue-400 font-medium mt-1">
                                    HAR Web Solutions • Executive Brief • {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                                  </p>
                                </div>
                                <span className="px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 font-mono text-xs font-bold border border-blue-500/30">
                                  CONFIDENTIAL
                                </span>
                              </div>
                            </div>
                            <div className="prose prose-invert max-w-none text-sm leading-relaxed whitespace-pre-wrap font-sans text-slate-300">
                              {activeCreatorFile.content}
                            </div>
                          </div>
                        )
                      )}

                      {/* B. Presentation View */}
                      {activeCreatorFile.file_type === 'presentation' && (
                        <div className="h-full flex flex-col space-y-4 max-w-5xl mx-auto">
                          {/* Master 16:9 Slide Canvas */}
                          {(() => {
                            const slides = activeCreatorFile.metadata?.slides || [];
                            const currentSlide = slides[activeSlideIndex] || slides[0] || {};
                            return (
                              <div className="flex-1 flex flex-col bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 rounded-3xl p-8 shadow-2xl relative justify-between aspect-video min-h-[360px]">
                                {/* Slide Top Metadata */}
                                <div className="flex justify-between items-center text-xs text-slate-400 font-mono uppercase tracking-wider">
                                  <span className="px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/30 font-bold">
                                    Slide {activeSlideIndex + 1} of {slides.length}
                                  </span>
                                  <span className="font-bold text-slate-300">HAR Web Solutions Keynote</span>
                                </div>

                                {/* Slide Main Content */}
                                <div className="my-auto space-y-4">
                                  <input
                                    type="text"
                                    value={currentSlide.title || ''}
                                    onChange={(e) => handleUpdateSlideField(activeSlideIndex, 'title', e.target.value)}
                                    placeholder="Slide Title"
                                    className="w-full bg-transparent border-b border-transparent hover:border-slate-700 focus:border-blue-500 text-2xl sm:text-3xl font-black text-white focus:outline-none"
                                  />
                                  <input
                                    type="text"
                                    value={currentSlide.subtitle || ''}
                                    onChange={(e) => handleUpdateSlideField(activeSlideIndex, 'subtitle', e.target.value)}
                                    placeholder="Subtitle or strategic category"
                                    className="w-full bg-transparent border-b border-transparent hover:border-slate-700 focus:border-blue-500 text-sm text-cyan-400 font-medium focus:outline-none"
                                  />

                                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 items-center">
                                    <div className="md:col-span-2 space-y-2">
                                      {(currentSlide.bullets || []).map((bullet, bIdx) => (
                                        <div key={bIdx} className="flex items-center gap-2">
                                          <span className="w-1.5 h-1.5 rounded-full bg-blue-400 shrink-0"></span>
                                          <input
                                            type="text"
                                            value={bullet}
                                            onChange={(e) => {
                                              const updatedBullets = [...(currentSlide.bullets || [])];
                                              updatedBullets[bIdx] = e.target.value;
                                              handleUpdateSlideField(activeSlideIndex, 'bullets', updatedBullets);
                                            }}
                                            className="w-full bg-slate-900/60 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-blue-500 font-medium"
                                          />
                                        </div>
                                      ))}
                                    </div>

                                    {/* Key Metric Card */}
                                    <div className="bg-blue-500/10 border border-blue-500/30 rounded-2xl p-4 text-center space-y-1">
                                      <span className="text-[10px] uppercase font-bold text-blue-300 font-mono block">Impact Metric</span>
                                      <input
                                        type="text"
                                        value={currentSlide.key_metric || ''}
                                        onChange={(e) => handleUpdateSlideField(activeSlideIndex, 'key_metric', e.target.value)}
                                        placeholder="$15K / +140%"
                                        className="w-full bg-transparent text-xl sm:text-2xl font-black text-blue-400 text-center focus:outline-none"
                                      />
                                    </div>
                                  </div>
                                </div>

                                {/* Speaker Notes */}
                                <div className="pt-3 border-t border-slate-800">
                                  <span className="text-[10px] uppercase font-bold text-slate-400 font-mono block mb-1">Speaker Notes (Presenter View)</span>
                                  <input
                                    type="text"
                                    value={currentSlide.speaker_notes || ''}
                                    onChange={(e) => handleUpdateSlideField(activeSlideIndex, 'speaker_notes', e.target.value)}
                                    placeholder="Notes for Hafiz Ahmad Raza during presentation..."
                                    className="w-full bg-slate-950/70 border border-slate-800 rounded-xl px-3 py-1 text-xs text-slate-400 focus:outline-none focus:border-blue-500"
                                  />
                                </div>
                              </div>
                            );
                          })()}

                          {/* Horizontal Slide Deck Carousel / Navigator */}
                          <div className="flex items-center gap-2 overflow-x-auto pb-2 pt-1 no-scrollbar shrink-0">
                            {(activeCreatorFile.metadata?.slides || []).map((slide, sIdx) => (
                              <div
                                key={sIdx}
                                onClick={() => setActiveSlideIndex(sIdx)}
                                className={`relative w-40 h-24 rounded-2xl border p-2 flex flex-col justify-between cursor-pointer shrink-0 transition-all ${
                                  activeSlideIndex === sIdx
                                    ? 'bg-blue-500/20 border-blue-500 text-white shadow-lg shadow-blue-500/20 scale-105'
                                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                                }`}
                              >
                                <div className="flex justify-between items-center text-[9px] font-mono">
                                  <span className="font-bold">Slide {sIdx + 1}</span>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleDeleteSlide(sIdx);
                                    }}
                                    className="p-0.5 hover:text-rose-400 text-slate-500"
                                    title="Delete slide"
                                  >
                                    <Trash2 className="w-2.5 h-2.5" />
                                  </button>
                                </div>
                                <p className="text-[10.5px] font-bold line-clamp-2 leading-tight text-white">{slide.title || 'Untitled'}</p>
                                <span className="text-[8.5px] text-blue-400 font-mono truncate">{slide.key_metric || 'HAR 2026'}</span>
                              </div>
                            ))}

                            <button
                              onClick={handleAddSlide}
                              className="w-28 h-24 rounded-2xl border-2 border-dashed border-slate-800 hover:border-blue-500/50 bg-slate-950/50 text-slate-400 hover:text-blue-400 flex flex-col items-center justify-center gap-1.5 cursor-pointer shrink-0 transition-all text-xs font-bold"
                            >
                              <Plus className="w-4 h-4" />
                              <span>Add Slide</span>
                            </button>
                          </div>
                        </div>
                      )}

                      {/* C. Spreadsheet View */}
                      {activeCreatorFile.file_type === 'spreadsheet' && (
                        <div className="h-full flex flex-col space-y-4 max-w-6xl mx-auto">
                          <div className="flex items-center justify-between">
                            <div>
                              <h3 className="text-base font-bold text-white">Dynamic Data & Financial Grid</h3>
                              <p className="text-xs text-slate-400">Click any cell to edit numbers or labels. Auto-exportable to XLSX and CSV.</p>
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                onClick={handleAddSpreadsheetRow}
                                className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all"
                              >
                                <Plus className="w-3.5 h-3.5 text-emerald-400" />
                                <span>Add Row</span>
                              </button>
                              <button
                                onClick={handleAddSpreadsheetColumn}
                                className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all"
                              >
                                <Plus className="w-3.5 h-3.5 text-cyan-400" />
                                <span>Add Column</span>
                              </button>
                            </div>
                          </div>

                          {/* Grid Table Container */}
                          <div className="flex-1 overflow-auto border border-slate-800 rounded-2xl bg-slate-900/60 shadow-xl">
                            <table className="w-full text-left text-xs border-collapse">
                              <thead>
                                <tr className="bg-slate-950 border-b border-slate-800">
                                  <th className="p-3 text-[10px] font-mono text-slate-500 uppercase w-12 text-center">#</th>
                                  {(activeCreatorFile.metadata?.headers || ["Item", "Value"]).map((h, colIdx) => (
                                    <th key={colIdx} className="p-3 text-[11px] font-bold text-slate-300 uppercase font-mono tracking-wider">
                                      {h}
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-800/60 font-mono">
                                {(activeCreatorFile.metadata?.rows || []).map((row, rIdx) => (
                                  <tr key={rIdx} className="hover:bg-slate-800/40 transition-colors">
                                    <td className="p-2.5 text-center text-slate-500 text-[10px]">{rIdx + 1}</td>
                                    {row.map((cell, cIdx) => (
                                      <td key={cIdx} className="p-1.5">
                                        <input
                                          type="text"
                                          value={cell ?? ''}
                                          onChange={(e) => handleUpdateSpreadsheetCell(rIdx, cIdx, e.target.value)}
                                          className="w-full bg-slate-950/80 hover:bg-slate-950 focus:bg-slate-950 border border-transparent hover:border-slate-700 focus:border-emerald-500 rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none"
                                        />
                                      </td>
                                    ))}
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>

                          {activeCreatorFile.metadata?.summary_notes && (
                            <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800 text-xs text-slate-400">
                              <strong className="text-emerald-400 uppercase text-[10px] font-mono block mb-0.5">Analyst Notes:</strong>
                              {activeCreatorFile.metadata.summary_notes}
                            </div>
                          )}
                        </div>
                      )}

                      {/* D. Code View */}
                      {activeCreatorFile.file_type === 'code' && (
                        <div className="h-full flex flex-col space-y-2 max-w-5xl mx-auto">
                          <div className="flex items-center justify-between px-2">
                            <span className="text-xs font-mono text-amber-400 uppercase">
                              Language: {activeCreatorFile.format || 'Python'}
                            </span>
                            <button
                              onClick={() => {
                                navigator.clipboard.writeText(activeCreatorFile.content || '');
                                alert("Code copied to clipboard!");
                              }}
                              className="px-3 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all"
                            >
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copy Code</span>
                            </button>
                          </div>
                          <textarea
                            value={activeCreatorFile.content || ''}
                            onChange={(e) => setActiveCreatorFile({ ...activeCreatorFile, content: e.target.value })}
                            className="flex-1 w-full bg-slate-950 border border-slate-800 rounded-2xl p-5 text-xs text-emerald-300 font-mono leading-relaxed focus:outline-none focus:border-amber-500 resize-none shadow-inner"
                            spellCheck="false"
                          />
                        </div>
                      )}
                    </div>

                    {/* Bottom AI Brain Assistant Bar */}
                    <div className="p-3 bg-slate-950 border-t border-slate-800 shrink-0 space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 text-blue-400" />
                          <span className="text-[11px] font-bold text-white uppercase">AI File Creator Brain</span>
                        </div>
                        <div className="flex items-center gap-2 text-[10px] font-mono">
                          <span className="text-slate-400">Brain Provider:</span>
                          <select
                            value={creatorPreferredProvider}
                            onChange={(e) => setCreatorPreferredProvider(e.target.value)}
                            className="bg-slate-900 border border-slate-800 rounded-lg px-2 py-0.5 text-blue-400 font-bold focus:outline-none cursor-pointer"
                          >
                            <option value="gemini">Gemini 2.5 Flash</option>
                            <option value="groq">Groq Llama 3.3 70B</option>
                          </select>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={creatorPrompt}
                          onChange={(e) => setCreatorPrompt(e.target.value)}
                          placeholder="Tell Brain: 'Add 3 slides on ROI', 'Draft executive SLA clause', 'Expand Q3 financial projection'..."
                          disabled={creatorIsGenerating}
                          className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 font-medium"
                        />
                        <button
                          onClick={handleGenerateWithAIBrain}
                          disabled={!creatorPrompt.trim() || creatorIsGenerating}
                          className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:brightness-110 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-40 transition-all shadow-md shadow-blue-500/20 shrink-0"
                        >
                          <Wand2 className="w-3.5 h-3.5" />
                          <span>{creatorIsGenerating ? "Reasoning..." : "Generate with Brain"}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
                    <div className="p-4 rounded-3xl bg-blue-500/10 border border-blue-500/30 text-blue-400 shadow-xl shadow-blue-500/10">
                      <FolderGit2 className="w-12 h-12" />
                    </div>
                    <div className="max-w-md space-y-2">
                      <h3 className="text-base font-black text-white uppercase tracking-wider">Universal File Creator</h3>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        Generate, edit, and export executive PDF reports, client contracts, 10-slide keynote presentations, financial models, and production code scripts.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                      <button
                        onClick={() => handleCreateNewCreatorFile('document', 'pdf')}
                        className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:brightness-110 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-blue-500/20 cursor-pointer transition-all"
                      >
                        <FileText className="w-4 h-4" />
                        <span>New PDF Document</span>
                      </button>
                      <button
                        onClick={() => handleCreateNewCreatorFile('presentation', 'pptx_slides')}
                        className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 text-xs font-bold flex items-center gap-2 cursor-pointer transition-all"
                      >
                        <Clapperboard className="w-4 h-4 text-purple-400" />
                        <span>New Slide Deck</span>
                      </button>
                      <button
                        onClick={() => handleCreateNewCreatorFile('spreadsheet', 'xlsx')}
                        className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 text-xs font-bold flex items-center gap-2 cursor-pointer transition-all"
                      >
                        <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
                        <span>New Spreadsheet</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* VIEW 10: AUTONOMOUS AGENTIC WORKFLOWS & AUTOMATIONS (PHASE 10) */}
        {/* ============================================================== */}
        {/* VIEW 0: EXECUTIVE ASSISTANT TASKS, REMINDERS & SHARED INFO     */}
        {/* ============================================================== */}
        {activeView === 'tasks' && (
          <div className="flex-1 flex flex-col h-full bg-slate-950 overflow-y-auto p-4 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
              <div>
                <h2 className="text-base font-black text-white flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  Personal Assistant Hub: Tasks, Reminders &amp; Shared Info
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Share any information, note, contact, or task directly in chat or add items below — your assistant remembers and tracks everything.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveView('chat');
                  handleSendMessage('Give me my daily briefing with pending tasks, meetings, client projects, and important notes.');
                }}
                className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-black text-xs flex items-center gap-1.5 shadow-lg shadow-orange-500/20 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Ask Assistant for Daily Briefing</span>
              </button>
            </div>

            {briefingStats && (
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {[
                  { label: 'Pending Tasks', value: briefingStats.pending_tasks ?? 0, tone: 'text-amber-400' },
                  { label: 'Urgent / High', value: briefingStats.urgent_tasks ?? 0, tone: 'text-rose-400' },
                  { label: 'Saved Info & Notes', value: briefingStats.memories_count ?? memories.length, tone: 'text-emerald-400' },
                  { label: 'Client Projects', value: briefingStats.client_projects ?? 0, tone: 'text-cyan-400' },
                  { label: 'Meetings Booked', value: briefingStats.meeting_bookings ?? 0, tone: 'text-indigo-400' },
                ].map((stat, idx) => (
                  <div key={idx} className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800">
                    <div className={`text-xl font-black ${stat.tone}`}>{stat.value}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">{stat.label}</div>
                  </div>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* Left: Tasks & Reminders */}
              <div className="p-5 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-black uppercase tracking-wider text-slate-200 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-amber-400" />
                    Tasks &amp; Reminders
                  </h3>
                  <div className="flex items-center gap-1">
                    {['pending', 'completed', 'all'].map(f => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setTaskFilter(f)}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-bold capitalize cursor-pointer ${
                          taskFilter === f ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>

                <form onSubmit={handleCreateTask} className="p-3 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                  <input
                    type="text"
                    placeholder="Add a task or reminder (e.g. Call client Ahmed tomorrow 4pm)..."
                    value={newTaskTitle}
                    onChange={(e) => setNewTaskTitle(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                  <div className="grid grid-cols-3 gap-2">
                    <select
                      value={newTaskCategory}
                      onChange={(e) => setNewTaskCategory(e.target.value)}
                      className="bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-1.5 text-[11px] text-slate-300"
                    >
                      <option value="task">Task</option>
                      <option value="reminder">Reminder</option>
                      <option value="follow_up">Follow-up</option>
                      <option value="personal">Personal</option>
                      <option value="business">Business</option>
                    </select>
                    <select
                      value={newTaskPriority}
                      onChange={(e) => setNewTaskPriority(e.target.value)}
                      className="bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-1.5 text-[11px] text-slate-300"
                    >
                      <option value="urgent">Urgent</option>
                      <option value="high">High</option>
                      <option value="normal">Normal</option>
                      <option value="low">Low</option>
                    </select>
                    <input
                      type="text"
                      placeholder="Due (e.g. Tomorrow 5pm)"
                      value={newTaskDueAt}
                      onChange={(e) => setNewTaskDueAt(e.target.value)}
                      className="bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-1.5 text-[11px] text-white"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={creatingTask || !newTaskTitle.trim()}
                    className="w-full py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs cursor-pointer disabled:opacity-50"
                  >
                    {creatingTask ? 'Saving...' : '+ Add Task / Reminder'}
                  </button>
                </form>

                <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
                  {tasksList
                    .filter(t => taskFilter === 'all' ? true : (taskFilter === 'completed' ? t.status === 'completed' : t.status !== 'completed'))
                    .map(t => (
                      <div key={t.id} className={`p-3 rounded-2xl border flex items-start justify-between gap-3 ${t.status === 'completed' ? 'bg-slate-950/40 border-slate-800/60 opacity-70' : 'bg-slate-950 border-slate-800'}`}>
                        <div className="flex items-start gap-2.5 min-w-0">
                          <button
                            type="button"
                            onClick={() => handleToggleTaskStatus(t)}
                            className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 cursor-pointer ${
                              t.status === 'completed'
                                ? 'bg-emerald-500 border-emerald-400 text-slate-950'
                                : 'border-slate-600 hover:border-amber-400 text-transparent'
                            }`}
                            title={t.status === 'completed' ? 'Mark pending' : 'Mark completed'}
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <div className="min-w-0">
                            <p className={`text-xs font-semibold ${t.status === 'completed' ? 'line-through text-slate-400' : 'text-white'}`}>
                              {t.title}
                            </p>
                            <div className="flex flex-wrap items-center gap-1.5 mt-1 text-[10px]">
                              <span className={`px-1.5 py-0.2 rounded font-mono uppercase ${
                                t.priority === 'urgent' ? 'bg-rose-500/20 text-rose-300' :
                                t.priority === 'high' ? 'bg-amber-500/20 text-amber-300' :
                                'bg-slate-800 text-slate-400'
                              }`}>{t.priority}</span>
                              <span className="px-1.5 py-0.2 rounded bg-slate-800 text-slate-400 font-mono">{t.category}</span>
                              {t.due_at && <span className="text-cyan-300 font-mono">⏰ {t.due_at}</span>}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteTask(t.id)}
                          className="p-1 rounded-lg hover:bg-rose-500/20 text-slate-500 hover:text-rose-400 shrink-0 cursor-pointer"
                          title="Delete task"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  {tasksList.filter(t => taskFilter === 'all' ? true : (taskFilter === 'completed' ? t.status === 'completed' : t.status !== 'completed')).length === 0 && (
                    <p className="text-xs text-slate-500 text-center py-6">
                      No tasks in this view. Tell your Personal AI in Chat to add a task or reminder anytime.
                    </p>
                  )}
                </div>
              </div>

              {/* Right: Shared Information & Personal Memory Vault */}
              <div className="p-5 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-black uppercase tracking-wider text-slate-200 flex items-center gap-2">
                    <Database className="w-4 h-4 text-emerald-400" />
                    Shared Info &amp; Permanent Memory
                  </h3>
                  <div className="relative w-44">
                    <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2" />
                    <input
                      type="text"
                      placeholder="Search notes..."
                      value={memorySearchQuery}
                      onChange={(e) => setMemorySearchQuery(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-8 pr-2.5 py-1.5 text-[11px] text-white"
                    />
                  </div>
                </div>

                <form onSubmit={handleSaveMemory} className="p-3 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      type="text"
                      placeholder="Label (e.g. ali_phone)"
                      value={newMemKey}
                      onChange={(e) => setNewMemKey(e.target.value)}
                      className="bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-white"
                    />
                    <select
                      value={newMemCat}
                      onChange={(e) => setNewMemCat(e.target.value)}
                      className="bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-slate-300"
                    >
                      <option value="personal_note">Personal Note</option>
                      <option value="contact">Contact / Phone</option>
                      <option value="schedule">Schedule / Date</option>
                      <option value="finance">Finance / Pricing</option>
                      <option value="project_context">Project Context</option>
                      <option value="directive">Directive / Rule</option>
                      <option value="preference">Preference</option>
                      <option value="owner_profile">Owner Profile</option>
                    </select>
                    <input
                      type="text"
                      placeholder="Information / Fact to remember"
                      value={newMemVal}
                      onChange={(e) => setNewMemVal(e.target.value)}
                      className="bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-white"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={savingMem || !newMemKey.trim() || !newMemVal.trim()}
                    className="w-full py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs cursor-pointer disabled:opacity-50"
                  >
                    {savingMem ? 'Saving...' : '+ Save Info to Assistant Memory'}
                  </button>
                </form>

                <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
                  {memories
                    .filter(m => !memorySearchQuery.trim() || (`${m.key} ${m.value} ${m.category}`).toLowerCase().includes(memorySearchQuery.trim().toLowerCase()))
                    .map(m => (
                      <div key={m.id || m.key} className="p-3 rounded-2xl bg-slate-950 border border-slate-800 flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-bold text-amber-300 font-mono text-[11px]">{m.key}</span>
                            <span className="px-1.5 py-0.2 rounded bg-slate-800 text-[9px] uppercase font-mono text-slate-400">{m.category}</span>
                          </div>
                          <p className="text-xs text-slate-300 leading-relaxed break-words">{m.value}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteMemory(m.key)}
                          className="p-1 rounded-lg hover:bg-rose-500/20 text-slate-500 hover:text-rose-400 shrink-0 cursor-pointer"
                          title="Delete memory"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* VIEW 10: AUTONOMOUS AGENTIC WORKFLOWS & AUTOMATIONS (PHASE 10) */}
          <div className="flex-1 flex flex-col h-full bg-slate-950 overflow-hidden">
            {/* Top Action Bar */}
            <div className="h-14 border-b border-slate-800 bg-slate-900/70 px-4 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-gradient-to-br from-amber-500/20 to-yellow-500/20 border border-amber-500/40 text-amber-400">
                  <BrainCircuit className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-black text-white uppercase tracking-wider">Automations & Workflows</h2>
                    <span className="px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-[9px] font-mono text-amber-300 font-bold">
                      Phase 10 Active
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400">Autonomous multi-step creative pipelines, scheduled client audits & Drive archival</p>
                </div>
              </div>

              {/* Header Actions */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowCreateWorkflowModal(true)}
                  className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all"
                  title="Create custom workflow"
                >
                  <Plus className="w-3.5 h-3.5 text-amber-400" />
                  <span>New Workflow</span>
                </button>

                {activeWorkflow && (
                  <button
                    onClick={() => handleTriggerWorkflow(activeWorkflow.id)}
                    disabled={isTriggeringWorkflow}
                    className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 hover:brightness-110 text-slate-950 font-black text-xs flex items-center gap-1.5 cursor-pointer shadow-md shadow-amber-500/20 transition-all disabled:opacity-40"
                    title="Run all steps in this pipeline now"
                  >
                    <Play className={`w-3.5 h-3.5 ${isTriggeringWorkflow ? 'animate-spin' : ''}`} />
                    <span>{isTriggeringWorkflow ? "Running Pipeline..." : "Execute Pipeline Now"}</span>
                  </button>
                )}
              </div>
            </div>

            {/* Main Workflows Body */}
            <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
              {/* 1. Left Pipelines List & Presets Drawer */}
              <div className="w-full lg:w-80 border-b lg:border-b-0 lg:border-r border-slate-800 bg-slate-900/50 flex flex-col shrink-0 overflow-hidden">
                {/* Search & Category Filter */}
                <div className="p-3 border-b border-slate-800 space-y-2">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Search pipelines..."
                      value={workflowSearchQuery}
                      onChange={(e) => setWorkflowSearchQuery(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-8 pr-2.5 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 font-medium"
                    />
                  </div>

                  <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pb-0.5">
                    {[
                      { id: 'all', label: 'All' },
                      { id: 'Client Operations', label: 'Client' },
                      { id: 'Content Studio', label: 'Studio' },
                      { id: 'Analytics', label: 'Analytics' }
                    ].map(tab => (
                      <button
                        key={tab.id}
                        onClick={() => {
                          setWorkflowFilterCategory(tab.id);
                          loadWorkflows(tab.id);
                        }}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-bold cursor-pointer transition-colors whitespace-nowrap ${
                          workflowFilterCategory === tab.id
                            ? 'bg-amber-500 text-slate-950 shadow-sm'
                            : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Pipelines List */}
                <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
                  <span className="text-[10px] text-slate-400 uppercase font-bold px-1 block mb-1">
                    Pipelines ({workflowsList.filter(w => !workflowSearchQuery || w.name.toLowerCase().includes(workflowSearchQuery.toLowerCase())).length})
                  </span>

                  {workflowsList
                    .filter(w => !workflowSearchQuery || w.name.toLowerCase().includes(workflowSearchQuery.toLowerCase()))
                    .map(wf => {
                      const isSelected = activeWorkflow?.id === wf.id;
                      return (
                        <div
                          key={wf.id}
                          onClick={() => handleSelectWorkflow(wf.id)}
                          className={`group p-2.5 rounded-2xl border text-xs cursor-pointer transition-all flex flex-col gap-2 ${
                            isSelected
                              ? 'bg-amber-500/10 border-amber-500/40 text-amber-200 shadow-md shadow-amber-500/5'
                              : 'bg-slate-950/80 border-slate-800/80 hover:border-slate-700 text-slate-300'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <div className="p-1.5 rounded-xl bg-amber-500/20 text-amber-400 shrink-0">
                                <BrainCircuit className="w-3.5 h-3.5" />
                              </div>
                              <span className="font-bold text-[11.5px] truncate text-white">{wf.name}</span>
                            </div>

                            <button
                              onClick={(e) => handleDeleteWorkflow(wf.id, e)}
                              className="p-1 rounded-lg hover:bg-rose-500/20 text-slate-500 hover:text-rose-400 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer shrink-0"
                              title="Delete pipeline"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>

                          <div className="flex items-center justify-between text-[9.5px] font-mono text-slate-400 pt-1 border-t border-slate-800/60">
                            <span className="text-amber-400 font-bold">{wf.steps_count || 0} Stages</span>
                            <span className={`px-1.5 py-0.2 rounded font-bold uppercase ${
                              wf.last_run_status === 'SUCCESS' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                              wf.last_run_status === 'RUNNING' ? 'bg-amber-500/20 text-amber-400 animate-pulse border border-amber-500/30' :
                              wf.last_run_status === 'FAILED' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' :
                              'bg-slate-800 text-slate-400'
                            }`}>
                              {wf.last_run_status || 'IDLE'}
                            </span>
                            <span>{wf.trigger_type}</span>
                          </div>
                        </div>
                      );
                    })}

                  {/* Preset Blueprints Drawer */}
                  <div className="pt-4 border-t border-slate-800 space-y-2">
                    <span className="text-[10px] text-slate-400 uppercase font-bold px-1 block">
                      Curated Autonomous Blueprints
                    </span>
                    <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                      {(workflowPresetsList || []).map(preset => (
                        <div
                          key={preset.id}
                          className="p-2 rounded-xl border bg-slate-950/60 border-slate-800/80 hover:border-slate-700 text-slate-300 text-[11px] space-y-1"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-bold truncate text-white">{preset.name}</span>
                            <button
                              onClick={() => handleApplyWorkflowPreset(preset)}
                              className="px-2 py-0.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 font-bold text-[9px] cursor-pointer transition-colors"
                              title="Clone blueprint"
                            >
                              + Clone
                            </button>
                          </div>
                          <p className="text-[9.5px] text-slate-400 line-clamp-2 leading-tight">{preset.description}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* 2. Center Dynamic Execution Monitor & Step Pipeline */}
              <div className="flex-1 flex flex-col bg-slate-950 overflow-hidden relative">
                {activeWorkflow ? (
                  <div className="flex-1 flex flex-col h-full overflow-hidden">
                    {/* Pipeline Info & Quick Stats Header */}
                    <div className="p-4 border-b border-slate-800 bg-slate-900/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-base font-black text-white">{activeWorkflow.name}</h3>
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-mono font-bold uppercase ${
                            activeWorkflow.last_run_status === 'SUCCESS' ? 'bg-emerald-500/20 text-emerald-400' :
                            activeWorkflow.last_run_status === 'RUNNING' ? 'bg-amber-500/20 text-amber-400 animate-pulse' :
                            'bg-slate-800 text-slate-400'
                          }`}>
                            {activeWorkflow.last_run_status || 'IDLE'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5 max-w-2xl">{activeWorkflow.description}</p>
                      </div>

                      <div className="flex items-center gap-2">
                        <div className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-[10px] font-mono text-slate-400 space-y-0.5">
                          <div>Trigger: <strong className="text-amber-400 uppercase">{activeWorkflow.trigger_type}</strong></div>
                          {activeWorkflow.cron_schedule && (
                            <div>Cron: <strong className="text-cyan-400">{activeWorkflow.cron_schedule}</strong></div>
                          )}
                        </div>
                        <button
                          onClick={() => handleTriggerWorkflow(activeWorkflow.id)}
                          disabled={isTriggeringWorkflow}
                          className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 hover:brightness-110 text-slate-950 font-black text-xs flex items-center gap-1.5 cursor-pointer shadow-md shadow-amber-500/20 transition-all disabled:opacity-40"
                        >
                          <Play className={`w-3.5 h-3.5 ${isTriggeringWorkflow ? 'animate-spin' : ''}`} />
                          <span>{isTriggeringWorkflow ? "Running..." : "Run Pipeline"}</span>
                        </button>
                      </div>
                    </div>

                    {/* Step Visual Graph & Pipeline Sequence */}
                    <div className="p-4 sm:p-6 overflow-auto space-y-6">
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider font-mono">
                            Multi-Step Pipeline Architecture ({activeWorkflow.steps?.length || 0} Stages)
                          </span>
                          <span className="text-[10px] text-slate-500 font-mono">
                            Brain Planning • Universal Creators • Google Drive Archival
                          </span>
                        </div>

                        {/* Visual Step Cards Sequence */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                          {(activeWorkflow.steps || []).map((step, sIdx) => {
                            const isRunStep = workflowActiveRun?.steps_progress?.find(p => p.step_id === step.id);
                            const stepStatus = isRunStep?.status || "PENDING";
                            return (
                              <div
                                key={step.id || sIdx}
                                className={`p-4 rounded-2xl border transition-all flex flex-col justify-between space-y-3 relative overflow-hidden ${
                                  stepStatus === 'COMPLETED'
                                    ? 'bg-slate-900/90 border-emerald-500/40 shadow-md shadow-emerald-500/5'
                                    : stepStatus === 'RUNNING'
                                    ? 'bg-slate-900 border-amber-500 animate-pulse shadow-lg shadow-amber-500/10'
                                    : stepStatus === 'FAILED'
                                    ? 'bg-slate-900 border-rose-500/40'
                                    : 'bg-slate-950 border-slate-800/80 text-slate-400'
                                }`}
                              >
                                <div className="flex items-center justify-between">
                                  <span className="text-[10px] font-mono font-bold text-amber-400 uppercase">
                                    Stage {sIdx + 1}
                                  </span>
                                  <span className={`px-2 py-0.5 rounded-full text-[9px] font-mono font-bold uppercase ${
                                    stepStatus === 'COMPLETED' ? 'bg-emerald-500/20 text-emerald-400' :
                                    stepStatus === 'RUNNING' ? 'bg-amber-500/20 text-amber-400' :
                                    'bg-slate-800 text-slate-500'
                                  }`}>
                                    {stepStatus}
                                  </span>
                                </div>

                                <div>
                                  <h4 className="text-xs font-bold text-white leading-tight">{step.name}</h4>
                                  <span className="inline-block mt-1 text-[9.5px] font-mono px-2 py-0.5 rounded bg-slate-800/80 text-cyan-300">
                                    {step.action_type}
                                  </span>
                                </div>

                                <p className="text-[10px] text-slate-400 line-clamp-3 leading-relaxed">
                                  {step.prompt}
                                </p>

                                {isRunStep?.log && (
                                  <div className="pt-2 border-t border-slate-800 text-[9.5px] font-mono text-slate-300">
                                    {isRunStep.log}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Live Execution Console & Output Artifacts */}
                      {workflowActiveRun && (
                        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-6 space-y-4 shadow-2xl">
                          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                            <div className="flex items-center gap-2">
                              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
                              <h4 className="text-xs font-black text-white uppercase tracking-wider">
                                Execution Console (Run ID: {workflowActiveRun.id})
                              </h4>
                            </div>
                            <span className="text-[10px] font-mono text-slate-400">
                              Duration: <strong className="text-amber-400">{workflowActiveRun.duration_seconds ? `${workflowActiveRun.duration_seconds.toFixed(1)}s` : 'In Progress...'}</strong>
                            </span>
                          </div>

                          {/* Executive AI Synthesis */}
                          {workflowActiveRun.ai_execution_summary && (
                            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200 leading-relaxed font-sans">
                              <strong className="text-amber-400 uppercase font-mono block mb-1">
                                Executive AI Director Synthesis:
                              </strong>
                              {workflowActiveRun.ai_execution_summary}
                            </div>
                          )}

                          {/* Step Progress Logs */}
                          <div className="space-y-2">
                            <span className="text-[10px] uppercase font-bold text-slate-400 font-mono block">
                              Execution Step Telemetry
                            </span>
                            <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
                              {(workflowActiveRun.steps_progress || []).map((prog, pIdx) => (
                                <div
                                  key={pIdx}
                                  className="p-3 rounded-xl bg-slate-950 border border-slate-800/80 text-xs space-y-1.5"
                                >
                                  <div className="flex items-center justify-between">
                                    <span className="font-bold text-white text-[11px]">
                                      {prog.step_index}. {prog.step_name}
                                    </span>
                                    <span className="text-[9.5px] font-mono text-emerald-400 font-bold">
                                      {prog.duration_seconds ? `${prog.duration_seconds.toFixed(2)}s` : 'OK'}
                                    </span>
                                  </div>
                                  <p className="text-[10px] text-slate-400 font-mono">{prog.log}</p>

                                  {/* Artifact Links */}
                                  {prog.artifacts && prog.artifacts.length > 0 && (
                                    <div className="flex flex-wrap items-center gap-2 pt-1">
                                      {prog.artifacts.map((art, aIdx) => (
                                        art.exported_url ? (
                                          <a
                                            key={aIdx}
                                            href={art.exported_url}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="px-2.5 py-1 rounded-lg bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 font-mono text-[9px] font-bold flex items-center gap-1 transition-colors"
                                          >
                                            <ExternalLink className="w-3 h-3" />
                                            <span>Open {art.title} ({art.format?.toUpperCase()})</span>
                                          </a>
                                        ) : art.folder ? (
                                          <span
                                            key={aIdx}
                                            className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 font-mono text-[9px] font-bold flex items-center gap-1"
                                          >
                                            <Check className="w-3 h-3" />
                                            <span>Synced to Drive: HAR-PERSONAL-AI/{art.folder}/</span>
                                          </span>
                                        ) : null
                                      ))}
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
                    <div className="p-4 rounded-3xl bg-amber-500/10 border border-amber-500/30 text-amber-400 shadow-xl shadow-amber-500/10">
                      <BrainCircuit className="w-12 h-12" />
                    </div>
                    <div className="max-w-md space-y-2">
                      <h3 className="text-base font-black text-white uppercase tracking-wider">Autonomous Workflows</h3>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        Select a pipeline on the left or create a new automated workflow to execute multi-stage creative, reporting, and archival operations.
                      </p>
                    </div>
                    <button
                      onClick={() => setShowCreateWorkflowModal(true)}
                      className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-amber-500 to-yellow-400 hover:brightness-110 text-slate-950 font-black text-xs flex items-center gap-2 shadow-lg shadow-amber-500/20 cursor-pointer transition-all"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Create New Workflow</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

      </main>

      {/* ============================================================== */}
      {/* MODAL 1: FILE DEEP INSPECTION & EXTRACTED TEXT MODAL */}
      {/* ============================================================== */}
      {selectedFileModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-3xl bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4 shadow-2xl max-h-[90vh] flex flex-col">
            
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-slate-950 border border-slate-800">
                  {getFileIcon(selectedFileModal.file_type, selectedFileModal.filename)}
                </div>
                <div>
                  <h3 className="text-sm font-black text-white">{selectedFileModal.filename}</h3>
                  <p className="text-[10px] text-slate-400 font-mono">
                    {formatSize(selectedFileModal.file_size)} • {selectedFileModal.mime_type} • ID: {selectedFileModal.id}
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setSelectedFileModal(null)}
                className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="space-y-4 flex-1 overflow-y-auto pr-1">
              
              {/* Media Preview (Audio player, image viewer, or video) */}
              {selectedFileModal.preview_url && (
                <div>
                  {selectedFileModal.file_type === 'image' && (
                    <div className="max-h-72 rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 flex items-center justify-center">
                      <img 
                        src={selectedFileModal.preview_url} 
                        alt="" 
                        className="max-h-72 object-contain" 
                      />
                    </div>
                  )}

                  {selectedFileModal.file_type === 'audio' && (
                    <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex flex-col items-center gap-2">
                      <Music className="w-8 h-8 text-cyan-400" />
                      <audio controls src={selectedFileModal.preview_url} className="w-full max-w-md" />
                    </div>
                  )}

                  {selectedFileModal.file_type === 'video' && (
                    <div className="max-h-72 rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 flex items-center justify-center">
                      <video controls src={selectedFileModal.preview_url} className="max-h-72 w-full object-contain" />
                    </div>
                  )}
                </div>
              )}

              {/* Analysis Summary */}
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-1.5">
                <span className="text-[10px] uppercase font-bold text-amber-400 tracking-wider">
                  AI Multimodal Intelligence Summary
                </span>
                <p className="text-xs text-slate-200 leading-relaxed whitespace-pre-line">
                  {selectedFileModal.analysis_summary}
                </p>
              </div>

              {/* Extracted Text / Code / Transcript */}
              {(selectedFileModal.extracted_text || selectedFileModal.extracted_text_preview) && (
                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-1.5">
                  <span className="text-[10px] uppercase font-bold text-cyan-400 tracking-wider">
                    Extracted Content & Structured Parsing
                  </span>
                  <pre className="text-[11px] font-mono text-slate-300 bg-slate-900/80 p-3 rounded-xl overflow-x-auto max-h-60 leading-relaxed">
                    {selectedFileModal.extracted_text || selectedFileModal.extracted_text_preview}
                  </pre>
                </div>
              )}

            </div>

            {/* Modal Footer */}
            <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    handleAttachAndChatWithFile(selectedFileModal);
                    setSelectedFileModal(null);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-md shadow-amber-500/20"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Attach to Chat</span>
                </button>

                <button
                  onClick={() => handleSyncFileToDrive(selectedFileModal.id)}
                  disabled={syncingFileId === selectedFileModal.id}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-400 border border-emerald-500/30 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Cloud className="w-4 h-4" />
                  <span>{syncingFileId === selectedFileModal.id ? "Syncing..." : "Sync to Drive"}</span>
                </button>
              </div>

              <button
                onClick={() => setSelectedFileModal(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}


      {/* ============================================================== */}
      {/* MODAL 2: PERSONAL MEMORY & DIRECTIVES */}
      {/* ============================================================== */}
      {showMemoryModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4 shadow-2xl max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Database className="w-5 h-5 text-amber-400" />
                <h3 className="text-sm font-black text-white uppercase">Personal Memory & Directives</h3>
              </div>
              <button 
                onClick={() => setShowMemoryModal(false)}
                className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-[11.5px] text-slate-300">
              The Personal AI Brain automatically recalls these directives, rules, and facts in every interaction.
            </p>

            {/* Add New Directive Form */}
            <form onSubmit={handleSaveMemory} className="p-3 bg-slate-950 border border-slate-800 rounded-2xl space-y-2">
              <span className="text-[10px] uppercase font-bold text-amber-400">Add New Directive</span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  placeholder="Key (e.g. coding_preference)"
                  value={newMemKey}
                  onChange={(e) => setNewMemKey(e.target.value)}
                  className="bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-amber-500"
                />
                <select
                  value={newMemCat}
                  onChange={(e) => setNewMemCat(e.target.value)}
                  className="bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-slate-300 focus:outline-none"
                >
                  <option value="personal_note">Personal Note</option>
                  <option value="contact">Contact / Phone</option>
                  <option value="schedule">Schedule / Date</option>
                  <option value="finance">Finance / Billing</option>
                  <option value="directive">Directive</option>
                  <option value="preference">Preference</option>
                  <option value="owner_profile">Owner Profile</option>
                  <option value="project_context">Project Context</option>
                </select>
                <input
                  type="text"
                  placeholder="Directive / Fact Value"
                  value={newMemVal}
                  onChange={(e) => setNewMemVal(e.target.value)}
                  className="bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-amber-500 sm:col-span-1"
                />
              </div>
              <button
                type="submit"
                disabled={savingMem || !newMemKey.trim() || !newMemVal.trim()}
                className="w-full py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs cursor-pointer disabled:opacity-50"
              >
                {savingMem ? "Saving..." : "+ Save Directive to Memory"}
              </button>
            </form>

            {/* Memory List */}
            <div className="flex-1 overflow-y-auto space-y-2 pr-1 max-h-64">
              {memories.map(m => (
                <div key={m.id} className="p-3 rounded-2xl bg-slate-950/80 border border-slate-800 flex items-start justify-between gap-3 text-xs">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-bold text-amber-300 font-mono text-[11px]">{m.key}</span>
                      <span className="px-1.5 py-0.2 rounded bg-slate-800 text-[9px] uppercase font-mono text-slate-400">
                        {m.category}
                      </span>
                    </div>
                    <p className="text-slate-300 leading-relaxed text-[11.5px]">{m.value}</p>
                  </div>
                  <button
                    onClick={() => handleDeleteMemory(m.key)}
                    className="p-1 rounded-lg hover:bg-rose-500/20 text-slate-500 hover:text-rose-400 shrink-0 cursor-pointer"
                    title="Delete Memory"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <button
              onClick={() => setShowMemoryModal(false)}
              className="w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}


      {/* ============================================================== */}
      {/* MODAL 3: AI PROVIDERS & ARCHITECTURAL STATUS */}
      {/* ============================================================== */}
      {showProvidersModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4 shadow-2xl max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                <h3 className="text-sm font-black text-white uppercase">AI Providers & Architectural Separation</h3>
              </div>
              <button 
                onClick={() => setShowProvidersModal(false)}
                className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-950 border border-emerald-500/30 text-xs text-slate-300 space-y-1.5">
              <p className="font-bold text-emerald-300">Core Principle Enforced:</p>
              <p className="leading-relaxed text-[11.5px]">
                {providerStatus?.architectural_rule || "Gemini and Groq are strictly reserved for the thinking Brain. Creative generation is routed exclusively through independent specialized providers."}
              </p>
            </div>

            <div className="space-y-3 flex-1 overflow-y-auto pr-1">
              <div>
                <h4 className="text-[11px] font-bold uppercase text-amber-400 mb-2">1. Thinking Brain Providers</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {providerStatus?.brain_providers && Object.entries(providerStatus.brain_providers).map(([k, p]) => (
                    <div key={k} className="p-3 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-white">{p.name}</span>
                        <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded ${p.configured ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'}`}>
                          {p.status}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-400">{p.role}</p>
                      {p.key_preview && (
                        <p className="text-[9.5px] font-mono text-amber-400">Key: {p.key_preview}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Key Update Form */}
              <form onSubmit={handleSaveBrainKeys} className="p-3 bg-slate-950 border border-slate-800 rounded-2xl space-y-2">
                <span className="text-[10px] uppercase font-bold text-amber-400">Update / Connect Brain Keys (Zero Generation Consumption)</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] text-slate-400 block mb-0.5">Groq API Key (starts with gsk_)</label>
                    <input
                      type="password"
                      placeholder="gsk_..."
                      value={groqKeyInput}
                      onChange={(e) => setGroqKeyInput(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-amber-500 font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 block mb-0.5">Google Gemini API Key (starts with AIzaSy)</label>
                    <input
                      type="password"
                      placeholder="AIzaSy..."
                      value={geminiKeyInput}
                      onChange={(e) => setGeminiKeyInput(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-500 font-mono"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={savingKeys || (!groqKeyInput.trim() && !geminiKeyInput.trim())}
                  className="w-full py-1.5 rounded-xl bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 hover:brightness-110 text-slate-950 font-bold text-xs cursor-pointer disabled:opacity-50 transition-all"
                >
                  {savingKeys ? "Saving..." : "Save Brain API Keys"}
                </button>
              </form>

              <div>
                <h4 className="text-[11px] font-bold uppercase text-cyan-400 mb-2">2. Specialized Creative Generation Providers</h4>
                <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 text-xs space-y-2 text-slate-300">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white">Image & Video Adapters</span>
                    <span className="text-[9px] font-mono bg-cyan-500/20 text-cyan-300 px-1.5 py-0.5 rounded">
                      Independent Adapters
                    </span>
                  </div>
                  <p className="text-[11.5px] leading-relaxed">
                    Fal.ai, Replicate, Runway, Kling, Stability AI, and local FFmpeg pipelines operate with independent credentials. Your Brain API keys will never be exposed or consumed for creative generation jobs.
                  </p>
                </div>
              </div>
            </div>

            <button
              onClick={() => setShowProvidersModal(false)}
              className="w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}


      {/* ============================================================== */}
      {/* MODAL 4: ORCHESTRATION TOOLS */}
      {/* ============================================================== */}
      {showToolsModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-xl bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4 shadow-2xl max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Wrench className="w-5 h-5 text-emerald-400" />
                <h3 className="text-sm font-black text-white uppercase">Registered AI Tools</h3>
              </div>
              <button 
                onClick={() => setShowToolsModal(false)}
                className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 flex-1 overflow-y-auto pr-1">
              {toolsList.map((t, idx) => (
                <div key={idx} className="p-3 rounded-2xl bg-slate-950 border border-slate-800 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-emerald-300 font-mono text-[11.5px]">{t.name}</span>
                    <span className="text-[9px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded font-mono">
                      Tool Active
                    </span>
                  </div>
                  <p className="text-slate-300 text-[11px] leading-relaxed">{t.description}</p>
                </div>
              ))}
            </div>

            <button
              onClick={() => setShowToolsModal(false)}
              className="w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}


      {/* ============================================================== */}
      {/* MODAL 5: GOOGLE DRIVE CONFIGURATION & RETENTION POLICY */}
      {/* ============================================================== */}
      {showDriveConfigModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-xl bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4 shadow-2xl max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Database className="w-5 h-5 text-amber-400" />
                <h3 className="text-sm font-black text-white uppercase">Google Drive Storage Settings</h3>
              </div>
              <button 
                onClick={() => setShowDriveConfigModal(false)}
                className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveDriveCredentials} className="space-y-3 flex-1 overflow-y-auto pr-1">
              <div>
                <label className="text-[10px] text-slate-400 block mb-1">Google Account Email</label>
                <input
                  type="email"
                  value={driveEmailInput}
                  onChange={(e) => setDriveEmailInput(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-amber-500 font-mono"
                  placeholder="meharhammad994@gmail.com"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">OAuth Client ID (Optional)</label>
                  <input
                    type="text"
                    value={driveClientIdInput}
                    onChange={(e) => setDriveClientIdInput(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-500 font-mono text-[11px]"
                    placeholder="xxxx.apps.googleusercontent.com"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">OAuth Client Secret (Optional)</label>
                  <input
                    type="password"
                    value={driveClientSecretInput}
                    onChange={(e) => setDriveClientSecretInput(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-500 font-mono text-[11px]"
                    placeholder="GOCSPX-..."
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] text-slate-400 block mb-1">Google Drive Access Token / OAuth Token</label>
                <textarea
                  rows={2}
                  value={driveAccessTokenInput}
                  onChange={(e) => setDriveAccessTokenInput(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-amber-500 font-mono text-[11px] resize-none"
                  placeholder="ya29.a0..."
                />
                <span className="text-[9.5px] text-slate-400 block mt-0.5">
                  Local mirror preservation is active by default under uploads/personal_ai/HAR-PERSONAL-AI.
                </span>
              </div>

              {/* Retention Policy Form */}
              <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                <span className="text-[10px] font-bold uppercase text-amber-400">Retention & Cleanup Rules</span>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <label className="text-[10px] text-slate-400 block mb-0.5">Temporary-Files Retention</label>
                    <input
                      type="number"
                      value={tempRetentionDays}
                      onChange={(e) => setTempRetentionDays(parseInt(e.target.value) || 30)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-1 text-xs text-white focus:outline-none font-mono"
                    />
                    <span className="text-[9px] text-slate-400">Days until auto-cleanup</span>
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 block mb-0.5">Raw-Recordings Retention</label>
                    <input
                      type="number"
                      value={rawRetentionDays}
                      onChange={(e) => setRawRetentionDays(parseInt(e.target.value) || 365)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-1 text-xs text-white focus:outline-none font-mono"
                    />
                    <span className="text-[9px] text-slate-400">Days before archive</span>
                  </div>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowDriveConfigModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingDriveConfig}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 hover:brightness-110 text-slate-950 font-bold text-xs cursor-pointer disabled:opacity-50"
                >
                  {savingDriveConfig ? "Saving..." : "Save Settings"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}


      {/* ============================================================== */}
      {/* MODAL 6: CREATIVE GENERATION PROVIDERS CONFIGURATION */}
      {/* ============================================================== */}
      {showCreativeProvidersModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-xl bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4 shadow-2xl max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-400" />
                <h3 className="text-sm font-black text-white uppercase">Creative Generation Adapters</h3>
              </div>
              <button 
                onClick={() => setShowCreativeProvidersModal(false)}
                className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-950 border border-emerald-500/30 text-xs text-slate-300 space-y-1">
              <span className="font-bold text-emerald-300">Mandatory Rule Enforced:</span>
              <p className="text-[11px] leading-relaxed">
                Creative generation keys are stored completely independently from Gemini and Groq Brain keys. Your Brain keys will NEVER be billed or consumed for image rendering.
              </p>
            </div>

            <form onSubmit={handleSaveCreativeKeys} className="space-y-3 flex-1 overflow-y-auto pr-1">
              <div>
                <label className="text-[10px] text-slate-400 block mb-1">Fal.ai API Key (Flux.1 Pro/Dev)</label>
                <input
                  type="password"
                  value={falKeyInput}
                  onChange={(e) => setFalKeyInput(e.target.value)}
                  placeholder="key_..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-amber-500 font-mono"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-400 block mb-1">Replicate API Token (Flux / BiRefNet)</label>
                <input
                  type="password"
                  value={replicateTokenInput}
                  onChange={(e) => setReplicateTokenInput(e.target.value)}
                  placeholder="r8_..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-amber-500 font-mono"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-400 block mb-1">Stability AI Key (SD3.5 Large / Ultra)</label>
                <input
                  type="password"
                  value={stabilityKeyInput}
                  onChange={(e) => setStabilityKeyInput(e.target.value)}
                  placeholder="sk-..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-amber-500 font-mono"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreativeProvidersModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingCreativeKeys || (!falKeyInput.trim() && !replicateTokenInput.trim() && !stabilityKeyInput.trim())}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 hover:brightness-110 text-slate-950 font-bold text-xs cursor-pointer disabled:opacity-50"
                >
                  {savingCreativeKeys ? "Saving..." : "Save Creative Adapters"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL 7: CREATIVE VIDEO PROVIDERS CONFIGURATION */}
      {/* ============================================================== */}
      {showVideoProvidersModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-xl bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4 shadow-2xl max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Film className="w-5 h-5 text-purple-400" />
                <h3 className="text-sm font-black text-white uppercase">Creative Video Generation Adapters</h3>
              </div>
              <button 
                onClick={() => setShowVideoProvidersModal(false)}
                className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-950 border border-purple-500/30 text-xs text-slate-300 space-y-1">
              <span className="font-bold text-purple-300">Mandatory Rule Enforced:</span>
              <p className="text-[11px] leading-relaxed">
                Creative video generation keys are stored completely independently from Gemini and Groq Brain keys. Your Brain keys will NEVER be billed or consumed for video rendering or synthesis.
              </p>
            </div>

            <form onSubmit={handleSaveVideoProviders} className="space-y-3 flex-1 overflow-y-auto pr-1">
              <div>
                <label className="text-[10px] text-slate-400 block mb-1">Runway Gen-3 Alpha API Key</label>
                <input
                  type="password"
                  value={runwayKeyInput}
                  onChange={(e) => setRunwayKeyInput(e.target.value)}
                  placeholder="runway_..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-purple-500 font-mono"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-400 block mb-1">Kling AI Video API Key</label>
                <input
                  type="password"
                  value={klingKeyInput}
                  onChange={(e) => setKlingKeyInput(e.target.value)}
                  placeholder="kling_..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-purple-500 font-mono"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-400 block mb-1">Luma Dream Machine API Key</label>
                <input
                  type="password"
                  value={lumaKeyInput}
                  onChange={(e) => setLumaKeyInput(e.target.value)}
                  placeholder="luma_..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-purple-500 font-mono"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-400 block mb-1">Fal.ai Video (Hunyuan / Kling) API Key</label>
                <input
                  type="password"
                  value={falVideoKeyInput}
                  onChange={(e) => setFalVideoKeyInput(e.target.value)}
                  placeholder="key_..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-purple-500 font-mono"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowVideoProvidersModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingVideoKeys || (!runwayKeyInput.trim() && !klingKeyInput.trim() && !lumaKeyInput.trim() && !falVideoKeyInput.trim())}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-600 hover:brightness-110 text-white font-bold text-xs cursor-pointer disabled:opacity-50"
                >
                  {savingVideoKeys ? "Saving..." : "Save Video Adapters"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL 8: IMAGE COMPOSITE EXPORT & DOWNLOAD */}
      {/* ============================================================== */}
      {showImageExportModal && exportedImageResult && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Download className="w-5 h-5 text-pink-400" />
                <h3 className="text-sm font-black text-white uppercase">Master Image Composite Exported</h3>
              </div>
              <button 
                onClick={() => setShowImageExportModal(false)}
                className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Preview */}
            <div className="max-h-72 rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 flex items-center justify-center p-2">
              <img
                src={exportedImageResult.exported_url}
                alt="Exported Composite"
                className="max-h-64 object-contain rounded-xl"
              />
            </div>

            <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 text-xs font-mono text-slate-300 space-y-1">
              <div>Dimensions: <strong className="text-pink-400">{exportedImageResult.dimensions}</strong></div>
              <div>Format: <strong className="text-cyan-400">{exportedImageResult.format}</strong></div>
              <div>File Size: <strong className="text-emerald-400">{(exportedImageResult.file_size_bytes / 1024).toFixed(1)} KB</strong></div>
            </div>

            <div className="pt-2 flex items-center justify-between gap-3 border-t border-slate-800">
              <a
                href={exportedImageResult.exported_url}
                download
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-pink-500 to-rose-600 hover:brightness-110 text-white font-black text-xs flex items-center gap-2 shadow-lg shadow-pink-500/20 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Download Master Image</span>
              </a>

              <button
                type="button"
                onClick={() => setShowImageExportModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL 9: FILE EXPORT & GOOGLE DRIVE SYNC MODAL */}
      {/* ============================================================== */}
      {showCreatorExportModal && creatorExportResult && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-blue-500/20 border border-blue-500/40 text-blue-400">
                  <Download className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">File Export Ready</h3>
                  <span className="text-[10px] text-slate-400 font-mono">Format: {creatorExportResult.export_format?.toUpperCase()}</span>
                </div>
              </div>
              <button
                onClick={() => setShowCreatorExportModal(false)}
                className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3 text-xs">
              <div className="flex justify-between items-center text-slate-300">
                <span className="font-bold">Filename:</span>
                <span className="font-mono text-blue-400 truncate max-w-xs">{creatorExportResult.filename}</span>
              </div>
              <div className="flex justify-between items-center text-slate-300">
                <span className="font-bold">Destination:</span>
                <span className="text-emerald-400 font-semibold flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" />
                  HAR-PERSONAL-AI/Documents/
                </span>
              </div>
              <div className="flex justify-between items-center text-slate-300">
                <span className="font-bold">Drive Account:</span>
                <span className="font-mono text-slate-400">meharhammad994@gmail.com</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <a
                href={creatorExportResult.exported_url}
                download={creatorExportResult.filename}
                className="flex-1 py-2.5 px-4 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:brightness-110 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-blue-500/20 transition-all"
              >
                <Download className="w-4 h-4" />
                <span>Download {creatorExportResult.export_format?.toUpperCase()}</span>
              </a>
              <a
                href={creatorExportResult.exported_url}
                target="_blank"
                rel="noreferrer"
                className="py-2.5 px-4 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold flex items-center gap-1.5 transition-all"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Open Preview</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL 10: CREATE CUSTOM AUTONOMOUS WORKFLOW */}
      {/* ============================================================== */}
      {showCreateWorkflowModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-400">
                  <Play className="w-5 h-5 fill-amber-400" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">New Agentic Workflow Blueprint</h3>
                  <span className="text-[10px] text-slate-400 font-mono">Phase 10: Autonomous Multi-Step Engine</span>
                </div>
              </div>
              <button
                onClick={() => setShowCreateWorkflowModal(false)}
                className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-[11px] font-bold text-slate-300 block mb-1">Workflow Name *</label>
                <input
                  type="text"
                  value={newWorkflowName}
                  onChange={(e) => setNewWorkflowName(e.target.value)}
                  placeholder="e.g., Client Onboarding & Proposal Pipeline"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-300 block mb-1">Description & Objective</label>
                <textarea
                  rows={3}
                  value={newWorkflowDesc}
                  onChange={(e) => setNewWorkflowDesc(e.target.value)}
                  placeholder="Describe the end-to-end goal this autonomous workflow accomplishes..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-amber-400 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-300 block mb-1">Category</label>
                  <select
                    value={newWorkflowCategory}
                    onChange={(e) => setNewWorkflowCategory(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-amber-300 focus:outline-none focus:border-amber-400"
                  >
                    <option value="agency">Agency Operations</option>
                    <option value="creative">Creative Production</option>
                    <option value="reporting">Fiscal & Reporting</option>
                    <option value="content">Video & Content</option>
                    <option value="general">General Operations</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-300 block mb-1">Trigger Type</label>
                  <select
                    value={newWorkflowTrigger}
                    onChange={(e) => setNewWorkflowTrigger(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-amber-300 focus:outline-none focus:border-amber-400"
                  >
                    <option value="manual">Manual Execution</option>
                    <option value="scheduled">Scheduled (Cron)</option>
                    <option value="event">Event-Driven Hook</option>
                  </select>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-950 border border-amber-500/20 text-slate-300 text-[11px] space-y-1">
                <span className="font-bold text-amber-400">Autonomous Orchestration:</span>
                <p className="text-slate-400 leading-relaxed">
                  Upon creation, your workflow initializes with a 3-tier autonomous sequence (AI Brain Strategic Reasoning, Universal File Synthesis, and Google Drive auto-sync to <strong>meharhammad994@gmail.com</strong>).
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setShowCreateWorkflowModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCreateCustomWorkflow}
                disabled={!newWorkflowName.trim()}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 hover:brightness-110 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shadow-lg shadow-amber-500/20"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create Workflow Blueprint</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
