import type { CSSProperties } from "react";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import {
  Alert02Icon,
  AlertCircleIcon,
  ArrowDown01Icon,
  ArrowDown02Icon,
  ArrowReloadHorizontalIcon,
  ArrowRight01Icon,
  ArrowRight02Icon,
  ArrowTurnBackwardIcon,
  ArrowUp02Icon,
  ArrowUpFromLineIcon,
  BotIcon,
  BracketsIcon,
  BubbleChatIcon,
  Cancel01Icon,
  CheckmarkCircle02Icon,
  CloudDownloadIcon,
  CloudUploadIcon,
  ComponentIcon,
  ComputerIcon,
  Copy01Icon,
  CopyPlusIcon,
  CornerLeftUpIcon,
  CpuIcon,
  Cursor01Icon,
  Delete02Icon,
  Download04Icon,
  FileCodeIcon,
  Folder01Icon,
  Folder02Icon,
  FolderAddIcon,
  FrameIcon,
  FullScreenIcon,
  GitBranchIcon,
  GitCommitHorizontalIcon,
  GitCompareIcon,
  GitMergeIcon,
  GitPullRequestIcon,
  Globe02Icon,
  GridViewIcon,
  Heading01Icon,
  Heading02Icon,
  Heading03Icon,
  Image01Icon,
  ImageAdd01Icon,
  InformationCircleIcon,
  InputTextIcon,
  KeyboardIcon,
  LaptopIcon,
  LayoutGridIcon,
  LayoutListIcon,
  LayoutThreeColumnIcon,
  LayoutThreeRowIcon,
  LayoutTopIcon,
  Link01Icon,
  Link02Icon,
  LinkSquare02Icon,
  ListViewIcon,
  Loading03Icon,
  MagicWand01Icon,
  Mail01Icon,
  Message01Icon,
  MinusSignIcon,
  Moon02Icon,
  MoreHorizontalIcon,
  PauseIcon,
  PencilEdit02Icon,
  PlayIcon,
  PlaySquareIcon,
  PlusSignIcon,
  PowerIcon,
  RadioButtonIcon,
  RectangleHorizontalIcon,
  RectangleVerticalIcon,
  Redo02Icon,
  RefreshIcon,
  Search01Icon,
  SmartPhone01Icon,
  SourceCodeCircleIcon,
  SourceCodeIcon,
  SparklesIcon,
  SquareIcon,
  SquareLock02Icon,
  SquareUnlock02Icon,
  StopIcon,
  Sun03Icon,
  Tablet01Icon,
  Tap01Icon,
  TestTube01Icon,
  TextAlignCenterIcon,
  TextAlignLeftIcon,
  TextAlignRightIcon,
  TextFontIcon,
  TextWrapIcon,
  Tick02Icon,
  Undo02Icon,
  UserGroupIcon,
  ViewIcon,
  ViewOffIcon,
} from "@hugeicons/core-free-icons";

/** Every icon in the editor and the hub: Hugeicons at one stroke width, under the names the code uses. */

export interface IconProps {
  size?: number;
  className?: string;
  style?: CSSProperties;
  strokeWidth?: number;
}
export type Icon = (props: IconProps) => React.JSX.Element;

const icon = (svg: IconSvgElement): Icon =>
  function Icon({ size = 16, strokeWidth = 1.75, ...rest }: IconProps) {
    return <HugeiconsIcon icon={svg} size={size} strokeWidth={strokeWidth} aria-hidden {...rest} />;
  };

export const AlertCircle = icon(AlertCircleIcon);
export const AlertTriangle = icon(Alert02Icon);
export const AlignCenter = icon(TextAlignCenterIcon);
export const AlignLeft = icon(TextAlignLeftIcon);
export const AlignRight = icon(TextAlignRightIcon);
export const ArrowDown = icon(ArrowDown02Icon);
export const ArrowRight = icon(ArrowRight02Icon);
export const ArrowUp = icon(ArrowUp02Icon);
export const ArrowUpFromLine = icon(ArrowUpFromLineIcon);
export const Bot = icon(BotIcon);
export const Braces = icon(SourceCodeCircleIcon);
export const Brackets = icon(BracketsIcon);
export const Check = icon(Tick02Icon);
export const CheckCircle2 = icon(CheckmarkCircle02Icon);
export const ChevronDown = icon(ArrowDown01Icon);
export const ChevronRight = icon(ArrowRight01Icon);
export const CircleDot = icon(RadioButtonIcon);
export const Code2 = icon(SourceCodeIcon);
export const Columns3 = icon(LayoutThreeColumnIcon);
export const Component = icon(ComponentIcon);
export const Copy = icon(Copy01Icon);
export const CopyPlus = icon(CopyPlusIcon);
export const CornerDownLeft = icon(ArrowTurnBackwardIcon);
export const CornerLeftUp = icon(CornerLeftUpIcon);
export const Cpu = icon(CpuIcon);
export const Download = icon(Download04Icon);
export const ExternalLink = icon(LinkSquare02Icon);
export const Eye = icon(ViewIcon);
export const EyeOff = icon(ViewOffIcon);
export const FileCode2 = icon(FileCodeIcon);
export const FlaskConical = icon(TestTube01Icon);
export const Folder = icon(Folder01Icon);
export const FolderOpen = icon(Folder02Icon);
export const FolderPlus = icon(FolderAddIcon);
export const Frame = icon(FrameIcon);
export const GitBranch = icon(GitBranchIcon);
export const GitCommitHorizontal = icon(GitCommitHorizontalIcon);
export const GitCompare = icon(GitCompareIcon);
export const GitMerge = icon(GitMergeIcon);
export const GitPullRequest = icon(GitPullRequestIcon);
export const Globe = icon(Globe02Icon);
export const Grid2x2 = icon(GridViewIcon);
export const Heading1 = icon(Heading01Icon);
export const Heading2 = icon(Heading02Icon);
export const Heading3 = icon(Heading03Icon);
export const Image = icon(Image01Icon);
export const ImagePlus = icon(ImageAdd01Icon);
export const Info = icon(InformationCircleIcon);
export const Keyboard = icon(KeyboardIcon);
export const Laptop = icon(LaptopIcon);
export const LayoutGrid = icon(LayoutGridIcon);
export const LayoutList = icon(LayoutListIcon);
export const Link = icon(Link01Icon);
export const Link2 = icon(Link02Icon);
export const List = icon(ListViewIcon);
export const LoaderCircle = icon(Loading03Icon);
export const Lock = icon(SquareLock02Icon);
export const LockOpen = icon(SquareUnlock02Icon);
export const Mail = icon(Mail01Icon);
export const MessageCircle = icon(BubbleChatIcon);
export const MessageSquare = icon(Message01Icon);
export const Minus = icon(MinusSignIcon);
export const Monitor = icon(ComputerIcon);
export const MonitorPlay = icon(PlaySquareIcon);
export const Moon = icon(Moon02Icon);
export const MoreHorizontal = icon(MoreHorizontalIcon);
export const MousePointer2 = icon(Cursor01Icon);
export const PanelTop = icon(LayoutTopIcon);
export const Pause = icon(PauseIcon);
export const Pencil = icon(PencilEdit02Icon);
export const Play = icon(PlayIcon);
export const Plus = icon(PlusSignIcon);
export const Pointer = icon(Tap01Icon);
export const Power = icon(PowerIcon);
export const RectangleHorizontal = icon(RectangleHorizontalIcon);
export const RectangleVertical = icon(RectangleVerticalIcon);
export const Redo2 = icon(Redo02Icon);
export const RefreshCcw = icon(RefreshIcon);
export const RefreshCw = icon(ArrowReloadHorizontalIcon);
export const RotateCcw = icon(ArrowReloadHorizontalIcon);
export const Rows3 = icon(LayoutThreeRowIcon);
export const Scan = icon(FullScreenIcon);
export const Search = icon(Search01Icon);
export const Smartphone = icon(SmartPhone01Icon);
export const Sparkles = icon(SparklesIcon);
export const Square = icon(SquareIcon);
export const Stop = icon(StopIcon);
export const Sun = icon(Sun03Icon);
export const Tablet = icon(Tablet01Icon);
export const TextCursorInput = icon(InputTextIcon);
export const Trash2 = icon(Delete02Icon);
export const Type = icon(TextFontIcon);
export const Undo2 = icon(Undo02Icon);
export const UploadCloud = icon(CloudUploadIcon);
export const CloudDownload = icon(CloudDownloadIcon);
export const Users = icon(UserGroupIcon);
export const Wand2 = icon(MagicWand01Icon);
export const WrapText = icon(TextWrapIcon);
export const X = icon(Cancel01Icon);
