// Native companions to the existing deliberately public starter worksheets.
// Never add private course catalogue files here or under public/.
export const NATIVE_RESOURCES = [
  {
    "id": "clear-writing",
    "format": "DOCX",
    "file": "/practical-toolkit/native/clear-writing.docx",
    "filename": "clear-writing.docx",
    "mime": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "bytes": 38453,
    "sha256": "6834bec4117b25e0c0ae7724c39643aa48a84406ca4f4a26546dec90dc181cee",
    "access": "public-starter",
    "version": "1.0"
  },
  {
    "id": "data-cleaning",
    "format": "XLSX",
    "file": "/practical-toolkit/native/data-cleaning.xlsx",
    "filename": "data-cleaning.xlsx",
    "mime": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "bytes": 4750,
    "sha256": "258bf4821465a0f7c0e0f7929927712bd135900a63c10530660bc6fbd0fc0adb",
    "access": "public-starter",
    "version": "1.0"
  },
  {
    "id": "data-to-slides",
    "format": "PPTX",
    "file": "/practical-toolkit/native/data-to-slides.pptx",
    "filename": "data-to-slides.pptx",
    "mime": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    "bytes": 27578,
    "sha256": "4d1ea30468e8b9bd636f0e6f362077c196d37b120a808c43c058dc0669d72a22",
    "access": "public-starter",
    "version": "1.0"
  },
  {
    "id": "executive-deck",
    "format": "PPTX",
    "file": "/practical-toolkit/native/executive-deck.pptx",
    "filename": "executive-deck.pptx",
    "mime": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    "bytes": 36636,
    "sha256": "9414b5294d2fe1715311f49e70a48068882b78067bdddefe6c7567a7437087fe",
    "access": "public-starter",
    "version": "1.0"
  },
  {
    "id": "family-life",
    "format": "DOCX",
    "file": "/practical-toolkit/native/family-life.docx",
    "filename": "family-life.docx",
    "mime": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "bytes": 38770,
    "sha256": "75f3e716ee09120c0cd91b2c4b3c72caf4982b351ae3fd9e9ea8a9056552a9e8",
    "access": "public-starter",
    "version": "1.0"
  },
  {
    "id": "formula-lab",
    "format": "XLSX",
    "file": "/practical-toolkit/native/formula-lab.xlsx",
    "filename": "formula-lab.xlsx",
    "mime": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "bytes": 8351,
    "sha256": "75ed17e73e91a8d8b416348a6b97caecc2a81e01f66d7eec5e33ec57fc6e18e4",
    "access": "public-starter",
    "version": "1.0"
  },
  {
    "id": "kpi-report",
    "format": "XLSX",
    "file": "/practical-toolkit/native/kpi-report.xlsx",
    "filename": "kpi-report.xlsx",
    "mime": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "bytes": 6795,
    "sha256": "2b35a26200c7a2ba7f68e6df675f04f56716159e40a4a02e96f38b6e162a61dd",
    "access": "public-starter",
    "version": "1.0"
  },
  {
    "id": "lookup-reconciliation",
    "format": "XLSX",
    "file": "/practical-toolkit/native/lookup-reconciliation.xlsx",
    "filename": "lookup-reconciliation.xlsx",
    "mime": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "bytes": 5229,
    "sha256": "4b71f0150b152f48621732120a7eac8ec7782a461d64141fc6c09ef2ddc4768e",
    "access": "public-starter",
    "version": "1.0"
  },
  {
    "id": "meeting-actions",
    "format": "DOCX",
    "file": "/practical-toolkit/native/meeting-actions.docx",
    "filename": "meeting-actions.docx",
    "mime": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "bytes": 38703,
    "sha256": "e7660b3017cb3545ad71f2e86e60c4e4118ead3a6b93d992b740b4083b0ea912",
    "access": "public-starter",
    "version": "1.0"
  },
  {
    "id": "requirements-testing",
    "format": "DOCX",
    "file": "/practical-toolkit/native/requirements-testing.docx",
    "filename": "requirements-testing.docx",
    "mime": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "bytes": 39001,
    "sha256": "444dfc61ff2ff32883ab2bcc089e8da84461978d3212d947395cc3ed4930236b",
    "access": "public-starter",
    "version": "1.0"
  },
  {
    "id": "sop-workflow",
    "format": "DOCX",
    "file": "/practical-toolkit/native/sop-workflow.docx",
    "filename": "sop-workflow.docx",
    "mime": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "bytes": 38930,
    "sha256": "bf85be5bc2e8b57c6220dbf8e5ce328523f0626cce8314891ddebbf427646861",
    "access": "public-starter",
    "version": "1.0"
  },
  {
    "id": "weekly-plan",
    "format": "XLSX",
    "file": "/practical-toolkit/native/weekly-plan.xlsx",
    "filename": "weekly-plan.xlsx",
    "mime": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "bytes": 4834,
    "sha256": "d3af43fa477ed54ab3462a17bbea752f1ea717be6c506cc8b394884e744767a0",
    "access": "public-starter",
    "version": "1.0"
  }
]
export const nativeResourceFor = id => NATIVE_RESOURCES.find(r => r.id === id) || null
