import {
  History,
  UserX,
  UserCheck,
  Star,
  Shield,
  Trash2,
  Eye,
  Edit,
  Download,
  Upload,
  LogIn,
  LogOut,
  Settings,
  Lock,
  Unlock,
  MessageCircle,
  Home,
  Calendar,
  CreditCard,
  Bell,
  UserPlus,
  AlertCircle,
  CheckCircle,
  X
} from "lucide-react"

export const defaultActionIcons: Record<string, { icon: any; color: string; bg: string; label: string }> = {
  // User management
  USER_SUSPENDED: { 
    icon: UserX, 
    color: 'text-orange-600', 
    bg: 'bg-orange-50',
    label: 'User Suspended'
  },
  USER_UNSUSPENDED: { 
    icon: UserCheck, 
    color: 'text-green-600', 
    bg: 'bg-green-50',
    label: 'User Unsuspended'
  },
  USER_PROMOTED: { 
    icon: Star, 
    color: 'text-purple-600', 
    bg: 'bg-purple-50',
    label: 'Promoted to Admin'
  },
  USER_DEMOTED: { 
    icon: Shield, 
    color: 'text-blue-600', 
    bg: 'bg-blue-50',
    label: 'Demoted from Admin'
  },
  USER_DELETED: { 
    icon: Trash2, 
    color: 'text-red-600', 
    bg: 'bg-red-50',
    label: 'User Deleted'
  },
  USER_CREATED: { 
    icon: UserPlus, 
    color: 'text-emerald-600', 
    bg: 'bg-emerald-50',
    label: 'User Created'
  },
  
  // Authentication
  USER_LOGIN: { 
    icon: LogIn, 
    color: 'text-blue-600', 
    bg: 'bg-blue-50',
    label: 'User Login'
  },
  USER_LOGOUT: { 
    icon: LogOut, 
    color: 'text-gray-600', 
    bg: 'bg-gray-50',
    label: 'User Logout'
  },
  
  // Booking logs
  BOOKING_CREATED: { 
    icon: Calendar, 
    color: 'text-indigo-600', 
    bg: 'bg-indigo-50',
    label: 'Booking Created'
  },
  BOOKING_CANCELLED: { 
    icon: X, 
    color: 'text-red-600', 
    bg: 'bg-red-50',
    label: 'Booking Cancelled'
  },
  BOOKING_MODIFIED: { 
    icon: Edit, 
    color: 'text-amber-600', 
    bg: 'bg-amber-50',
    label: 'Booking Modified'
  },
  BOOKING_CONFIRMED: { 
    icon: CheckCircle, 
    color: 'text-emerald-600', 
    bg: 'bg-emerald-50',
    label: 'Booking Confirmed'
  },
  
  // Payment logs
  PAYMENT_PROCESSED: { 
    icon: CreditCard, 
    color: 'text-emerald-600', 
    bg: 'bg-emerald-50',
    label: 'Payment Processed'
  },
  PAYMENT_FAILED: { 
    icon: AlertCircle, 
    color: 'text-red-600', 
    bg: 'bg-red-50',
    label: 'Payment Failed'
  },
  PAYMENT_REFUNDED: { 
    icon: Download, 
    color: 'text-purple-600', 
    bg: 'bg-purple-50',
    label: 'Payment Refunded'
  },
  
  // Content logs
  PROPERTY_CREATED: { 
    icon: Home, 
    color: 'text-blue-600', 
    bg: 'bg-blue-50',
    label: 'Property Created'
  },
  PROPERTY_UPDATED: { 
    icon: Edit, 
    color: 'text-amber-600', 
    bg: 'bg-amber-50',
    label: 'Property Updated'
  },
  PROPERTY_DELETED: { 
    icon: Trash2, 
    color: 'text-red-600', 
    bg: 'bg-red-50',
    label: 'Property Deleted'
  },
  
  // Review logs
  REVIEW_SUBMITTED: { 
    icon: MessageCircle, 
    color: 'text-pink-600', 
    bg: 'bg-pink-50',
    label: 'Review Submitted'
  },
  REVIEW_MODERATED: { 
    icon: Shield, 
    color: 'text-indigo-600', 
    bg: 'bg-indigo-50',
    label: 'Review Moderated'
  },
  
  // Settings logs
  SETTINGS_CHANGED: { 
    icon: Settings, 
    color: 'text-gray-600', 
    bg: 'bg-gray-50',
    label: 'Settings Changed'
  },
  PERMISSIONS_UPDATED: { 
    icon: Lock, 
    color: 'text-purple-600', 
    bg: 'bg-purple-50',
    label: 'Permissions Updated'
  },
  
  // Notification logs
  NOTIFICATION_SENT: { 
    icon: Bell, 
    color: 'text-amber-600', 
    bg: 'bg-amber-50',
    label: 'Notification Sent'
  },
  
  // Default fallback
  DEFAULT: { 
    icon: History, 
    color: 'text-gray-600', 
    bg: 'bg-gray-50',
    label: 'Action'
  }
}