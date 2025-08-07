export const LEASE_I18N = {
  sections: {
    term: {
      title: "契約期間 / Term",
      titleEN: "Term",
      titleJP: "契約期間"
    },
    notice: {
      title: "解約通知 / Termination Notice", 
      titleEN: "Termination Notice",
      titleJP: "解約通知"
    },
    penalty: {
      title: "短期解約違約金 / Early-Termination Penalty",
      titleEN: "Early-Termination Penalty", 
      titleJP: "短期解約違約金"
    },
    renewal: {
      title: "更新料 / Renewal Fee",
      titleEN: "Renewal Fee",
      titleJP: "更新料"
    },
    rent: {
      title: "家賃・支払方法 / Rent & Payment",
      titleEN: "Rent & Payment",
      titleJP: "家賃・支払方法"
    },
    guarantor: {
      title: "保証会社 / Guarantor", 
      titleEN: "Guarantor",
      titleJP: "保証会社"
    },
    prohibited: {
      title: "禁止事項 / Prohibited Acts",
      titleEN: "Prohibited Acts", 
      titleJP: "禁止事項"
    },
    repairs: {
      title: "修繕・原状回復 / Repairs & Restoration",
      titleEN: "Repairs & Restoration",
      titleJP: "修繕・原状回復"
    }
  },
  
  common: {
    agree: "I have read / 内容を確認しました",
    agreeButton: "Agree / 同意する",
    save: "Save / 保存",
    edit: "Edit / 編集",
    agreed: "Agreed / 同意済み",
    unchecked: "Unchecked / 未確認",
    pending: "Pending / 保留中"
  },

  overview: {
    title: "Contract Summary / 契約概要",
    property: "物件情報 / Property",
    owner: "貸主情報 / Owner", 
    brokerage: "仲介会社 / Brokerage",
    tenant: "入居者情報 / Tenant"
  }
} as const

export const formatCurrency = (amount: number): string => {
  return `¥${amount.toLocaleString()}`
}

export const formatDate = (dateStr: string): { en: string; jp: string } => {
  const date = new Date(dateStr)
  const enFormat = date.toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'short', 
    day: 'numeric' 
  })
  const jpFormat = `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`
  
  return { en: enFormat, jp: jpFormat }
} 