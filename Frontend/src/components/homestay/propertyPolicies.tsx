// components/property/PropertyPolicies.tsx
import { useState } from "react"
import { 
  ChevronDown, Clock, CreditCard, Ban, Users, 
  Cigarette, PartyPopper, Dog, Check, X, ShieldCheck 
} from "lucide-react"

type PropertyPoliciesProps = {
  maxGuests: number
}

export function PropertyPolicies({ maxGuests }: PropertyPoliciesProps) {
  const [activePolicy, setActivePolicy] = useState<string | null>(null)

  const policies = [
    {
      id: 'check',
      title: 'Check-in / Check-out',
      icon: Clock,
      content: (
        <div>
          <div className="grid grid-cols-2 gap-4 text-sm font-dmSans pt-3">
            <div>
              <p className="text-black/70 mb-1">Check-in</p>
              <p className="text-black font-semibold text-lg">From 3:00 PM</p>
            </div>
            <div>
              <p className="text-black/70 mb-1 text-sm">Check-out</p>
              <p className="text-black font-semibold text-lg">By 12:00 PM</p>
            </div>
          </div>
           <p className="text-black/70 text-sm/5 mt-3 font-dmSans">All departures after 12 PM will be considered as late departure and additional cost of RM50.00 per hour 
              will be applied to the Guest. If check-out is after 6PM, an extra night will be charged. 
              Please check for details with the Management.</p>
        </div>
      )
    },
    {
      id: 'cancel',
      title: 'Cancellation Policy',
      icon: CreditCard,
      content: (
        <div className="space-y-3 text-sm pt-3 font-dmSans">

          {/* Full refund (strict condition) */}
          <div className="flex gap-3">
            <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
              <Check size={12} className="text-green-600" />
            </div>
            <div>
              <p className="text-gray-900 font-medium">
                Full refund within 24 hours of booking (if check-in is more than 14 days away)
              </p>
              <p className="text-gray-500 text-sm mt-1">
                100% of the booking amount will be refunded
              </p>
            </div>
          </div>

          {/* 50% refund */}
          <div className="flex gap-3">
            <div className="w-6 h-6 bg-amber-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
              <Clock size={12} className="text-amber-600" />
            </div>
            <div>
              <p className="text-gray-900 font-medium">
                50% refund if cancelled 14 days or more before check-in
              </p>
              <p className="text-gray-500 text-sm mt-1">
                Applies after the 24-hour free cancellation window
              </p>
            </div>
          </div>

          {/* No refund */}
          <div className="flex gap-3">
            <div className="w-6 h-6 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
              <X size={12} className="text-red-600" />
            </div>
            <div>
              <p className="text-gray-900 font-medium">
                No refund within 14 days of check-in or for same-day cancellations
              </p>
              <p className="text-gray-500 text-sm mt-1">
                The full booking amount will be charged
              </p>
            </div>
          </div>

          {/* Security Deposit */}
          <div className="flex gap-3">
            <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
              <ShieldCheck size={12} className="text-blue-600" />
            </div>
            <div>
              <p className="text-gray-900 font-medium">
                Security deposit is always fully refundable
              </p>
              <p className="text-gray-500 text-sm mt-1">
                Returned automatically after cancellation or stay completion
              </p>
            </div>
          </div>

        </div>
      )
    },
    {
      id: 'rules',
      title: 'House Rules',
      icon: Ban,
      content: (
        <div className="space-y-3 pt-3">
          <div className="flex items-center gap-3 text-sm">
            <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
              <Users size={14} className="text-gray-600" />
            </div>
            <span className="text-gray-700">Maximum {maxGuests} guests</span>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
              <Clock size={14} className="text-gray-600" />
            </div>
            <span className="text-gray-700">Quiet hours after 10:00 PM</span>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
              <Cigarette size={14} className="text-gray-600" />
            </div>
            <span className="text-gray-700">No smoking inside the property</span>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
              <PartyPopper size={14} className="text-gray-600" />
            </div>
            <span className="text-gray-700">No parties or events</span>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
              <Dog size={14} className="text-gray-600" />
            </div>
            <span className="text-gray-700">Pets not allowed</span>
          </div>
        </div>
      )
    }
  ]

  return (
    <div className="space-y-6 pt-4">
      <h2 className="text-black font-canela text-3xl pb-5 pt-6 mb-8 border-b border-gray-300 tracking-wider">Policies</h2>
      
      {policies.map((policy) => {
        const Icon = policy.icon
        return (
          <div 
            key={policy.id}
            className={`border ${activePolicy === policy.id ? 'border-secondary' : 'border-gray-200'} rounded-lg overflow-hidden transition-all duration-500`}
          >
            <button
              onClick={() => setActivePolicy(activePolicy === policy.id ? null : policy.id)}
              className="w-full px-6 py-4 flex items-center justify-between bg-white hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center">
                  <Icon size={18} className="text-secondary" />
                </div>
                <span className="font-dmSans text-black text-lg">{policy.title}</span>
              </div>
              <ChevronDown size={20} className={`text-gray-500 transition-transform duration-500 ${activePolicy === policy.id ? 'rotate-180 text-secondary' : ''}`} />
            </button>
            <div className={`px-6 overflow-hidden transition-all duration-500 ${activePolicy === policy.id ? 'max-h-96 pb-6' : 'max-h-0'}`}>
              {policy.content}
            </div>
          </div>
        )
      })}
    </div>
  )
}