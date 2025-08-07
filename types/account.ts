export type EligibilityStatus = 'approved' | 'pending' | 'rejected'

export type AccountState = {
  eligibility: { 
    status: EligibilityStatus
  }
  access: { 
    allowed: boolean 
  }
  notifications: { 
    next_step_pre_viewing: { 
      unread: boolean
      updated_at: string 
    } 
  }
}

export type DocumentType = 'residence_card' | 'coe' | 'passport_photo'

export type DocumentSubmission = {
  type: DocumentType
  file?: File
  referralCompany?: string
  referralPerson?: string
}

export type Locale = 'en' | 'ja' 