import AnalyzeIcon from '@/core/icons/AnalyzeIcon.vue'
import CaretLeftIcon from '@/core/icons/CaretLeftIcon.vue'
import CaretRightIcon from '@/core/icons/CaretRightIcon.vue'
import CheckIcon from '@/core/icons/CheckIcon.vue'
import ChevronLeftIcon from '@/core/icons/ChevronLeftIcon.vue'
import ChevronRightIcon from '@/core/icons/ChevronRightIcon.vue'
import CompareIcon from '@/core/icons/CompareIcon.vue'
import DashboardIcon from '@/core/icons/DashboardIcon.vue'
import DatabaseIcon from '@/core/icons/DatabaseIcon.vue'
import DownloadIcon from '@/core/icons/DownloadIcon.vue'
import EyeIcon from '@/core/icons/EyeIcon.vue'
import FileReportIcon from '@/core/icons/FileReportIcon.vue'
import FilterIcon from '@/core/icons/FilterIcon.vue'
import FolderIcon from '@/core/icons/FolderIcon.vue'
import GearIcon from '@/core/icons/GearIcon.vue'
import HorizontalDistributeCenterIcon from '@/core/icons/HorizontalDistributeCenterIcon.vue'
import LayerIcon from '@/core/icons/LayerIcon.vue'
import LocationIcon from '@/core/icons/LocationIcon.vue'
import MapIcon from '@/core/icons/MapIcon.vue'
import MenuIcon from '@/core/icons/MenuIcon.vue'
import MinusIcon from '@/core/icons/MinusIcon.vue'
import PencilIcons from '@/core/icons/PencilIcons.vue'
import PlusIcon from '@/core/icons/PlusIcon.vue'
import PolarChartIcon from '@/core/icons/PolarChartIcon.vue'
import ProjectIcon from '@/core/icons/ProjectIcon.vue'
import ReportIcon from '@/core/icons/ReportIcon.vue'
import SaveIcon from '@/core/icons/SaveIcon.vue'
import ScanIcon from '@/core/icons/ScanIcon.vue'
import SearchIcon from '@/core/icons/SearchIcon.vue'
import ShowIcon from '@/core/icons/ShowIcon.vue'
import TrashIcon from '@/core/icons/TrashIcon.vue'
import WaterIcon from '@/core/icons/WaterIcon.vue'
import WorkflowIcon from '@/core/icons/WorkflowIcon.vue'
import CalendarIcon from '@/core/icons/CalendarIcon.vue'
import PulseIcon from '@/core/icons/PulseIcon.vue'
import FileDetailIcon from './FileDetailIcon.vue'
import PlayIcon from './PlayIcon.vue'
import TrendingUpIcon from './TrendingUpIcon.vue'
import CogIcon from './CogIcon.vue'
import UserIcon from './UserIcon.vue'
import LockIcon from './LockIcon.vue'
import EyeAltIcon from './EyeAltIcon.vue'
import EyeSlashIcon from './EyeSlashIcon.vue'
import EyeBigIcon from './EyeBigIcon.vue'
import EyeClosedIcon from './EyeClosedIcon.vue'
import JoystickButtonAltIcon from './JoystickButtonAltIcon.vue'
import ChevronsLeftIcon from './ChevronsLeftIcon.vue'
import ChevronsRightIcon from './ChevronsRightIcon.vue'
import ChartBarBigColumnIcon from './ChartBarBigColumnIcon.vue'
import ClockDashedIcon from './ClockDashedIcon.vue'
import InfoCircleIcon from './InfoCircleIcon.vue'
import ArrowToTopIcon from './ArrowToTopIcon.vue'
import CloudRainAltIcon from './CloudRainAltIcon.vue'
import CopyIcon from './CopyIcon.vue'
import EnterpriseIcon from './EnterpriseIcon.vue'
import UploadIcon from './UploadIcon.vue'
import XIcon from './XIcon.vue'

export const icons = {
  analyze: AnalyzeIcon,
  'caret-left': CaretLeftIcon,
  'caret-right': CaretRightIcon,
  check: CheckIcon,
  'chevron-left': ChevronLeftIcon,
  'chevron-right': ChevronRightIcon,
  'chevrons-left': ChevronsLeftIcon,
  'chevrons-right': ChevronsRightIcon,
  compare: CompareIcon,
  dashboard: DashboardIcon,
  database: DatabaseIcon,
  download: DownloadIcon,
  eye: EyeIcon,
  detail: EyeIcon,
  'file-report': FileReportIcon,
  filter: FilterIcon,
  folder: FolderIcon,
  gear: GearIcon,
  'horizontal-distribute-center': HorizontalDistributeCenterIcon,
  layer: LayerIcon,
  location: LocationIcon,
  map: MapIcon,
  menu: MenuIcon,
  minus: MinusIcon,
  pencil: PencilIcons,
  edit: PencilIcons,
  plus: PlusIcon,
  'polar-chart': PolarChartIcon,
  project: ProjectIcon,
  report: ReportIcon,
  save: SaveIcon,
  scan: ScanIcon,
  search: SearchIcon,
  show: ShowIcon,
  trash: TrashIcon,
  delete: TrashIcon,
  water: WaterIcon,
  workflow: WorkflowIcon,
  calendar: CalendarIcon,
  pulse: PulseIcon,
  'file-detail': FileDetailIcon,
  play: PlayIcon,
  'trending-up': TrendingUpIcon,
  cog: CogIcon,
  user: UserIcon,
  lock: LockIcon,
  'eye-alt': EyeAltIcon,
  'eye-slash': EyeSlashIcon,
  'eye-big': EyeBigIcon,
  'eye-closed': EyeClosedIcon,
  'joystick-button-alt': JoystickButtonAltIcon,
  'chart-bar-big-col': ChartBarBigColumnIcon,
  'clock-dashed': ClockDashedIcon,
  'info-circle': InfoCircleIcon,
  'arrow-to-top': ArrowToTopIcon,
  'cloud-rain-alt': CloudRainAltIcon,
  copy: CopyIcon,
  enterprise: EnterpriseIcon,
  upload: UploadIcon,
  x: XIcon,
} as const

export type IconName = keyof typeof icons
