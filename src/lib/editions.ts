/**
 * LoktantraVani editions — annual / special printed publications.
 * To swap a PDF: re-upload to Firebase Storage at the same path and paste the new URL here.
 */

export type Edition = {
  slug: string;
  year: number;
  title: { en: string; hi: string };
  subtitle: { en: string; hi: string };
  tagline: { en: string; hi: string };
  focus: { en: string; hi: string };
  pages: number;
  pdfUrl: string;
  coverUrl: string;
  sections: { en: string; hi: string }[];
  /** Per-page JPG URLs (page 1..N) extracted from the PDF, for the inline carousel. */
  pages_jpg?: string[];
};

/** Display download counter = real Firestore count + this baseline. */
export const EDITION_DOWNLOAD_BASELINE = 100;

export const ANNUAL_EDITION_2026: Edition = {
  slug: "2026-annual",
  year: 2026,
  title: { en: "LoktantraVani 2026 — Annual Edition", hi: "लोकतंत्रवाणी 2026 — वार्षिक विशेषांक" },
  subtitle: { en: "Year of Organisation", hi: "संगठन का साल" },
  tagline: { en: "From Good Governance to Prosperity", hi: "सुशासन से समृद्धि" },
  focus: { en: "Bihar · Annual Edition 2026", hi: "बिहार · वार्षिक विशेषांक 2026" },
  pages: 65,
  pdfUrl: "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2Floktantravani-2026-annual.pdf?alt=media&token=eadd020d-3e49-43a9-b68a-29eceef92ed3",
  coverUrl: "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2Floktantravani-2026-annual-cover.png?alt=media&token=78790391-d4ac-4772-a796-6632c33fb2db",
  sections: [
    { en: "Special & Editorial", hi: "विशेष और संपादकीय" },
    { en: "Cover Story", hi: "आवरण कथा" },
    { en: "Organisation", hi: "संगठन" },
    { en: "Organisation to Government", hi: "संगठन से सरकार" },
    { en: "Campaign", hi: "अभियान" },
    { en: "History & Mandate", hi: "इतिहास और जनादेश" },
    { en: "Parliament & Legislature", hi: "संसद और विधानमंडल" },
    { en: "Good Governance", hi: "सुशासन" },
    { en: "Public Service & Development", hi: "जनसेवा और विकास" },
  ],
  pages_jpg: [
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F01.jpg?alt=media&token=de162f34-9282-4ec8-b001-8d161405d929",
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F02.jpg?alt=media&token=14f4e3cd-22af-482d-8c01-838f4a0dacd9",
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F03.jpg?alt=media&token=f39a0209-f6f7-49be-8e05-35e72b712c02",
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F04.jpg?alt=media&token=f05219d0-36b9-4c42-a4dd-59dcdccfef1b",
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F05.jpg?alt=media&token=4a84f849-3b43-4097-834c-b33ef033e801",
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F06.jpg?alt=media&token=dce99f0f-7943-4619-b9c6-87f40e2a8e26",
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F07.jpg?alt=media&token=3f28637e-8aa1-46c2-b31d-952fef3631a9",
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F08.jpg?alt=media&token=99b5838e-6053-4430-89d1-a3cb39c520e4",
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F09.jpg?alt=media&token=0132e071-2ea1-4a91-820b-6f4955615297",
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F10.jpg?alt=media&token=d0c68818-966f-4910-a48d-35edc0fcd428",
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F11.jpg?alt=media&token=467c31f3-13bf-4dbb-9feb-a43e169b3de9",
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F12.jpg?alt=media&token=709db4a1-402d-45e0-9f8a-e70df03ea20b",
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F13.jpg?alt=media&token=216dfe74-02ce-49e4-b305-3c802c93c87f",
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F14.jpg?alt=media&token=edd37aa7-4022-4e33-8f3c-e473efd78335",
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F15.jpg?alt=media&token=36314bf3-96ce-406a-b1eb-2bcac06929cd",
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F16.jpg?alt=media&token=91703ef2-b7fd-4c73-bd6a-a4f773e68c41",
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F17.jpg?alt=media&token=e62cb7f8-350a-42ae-8ad6-d0386971f319",
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F18.jpg?alt=media&token=16372358-4cb9-4a27-9c4f-4918464d62b1",
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F19.jpg?alt=media&token=7b575ca4-aa77-4a4f-a9b6-c93dc60c2129",
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F20.jpg?alt=media&token=a14d72b4-f17e-447a-8096-d2a68d0acd1e",
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F21.jpg?alt=media&token=2b7ef846-39db-400a-afe8-9936908af034",
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F22.jpg?alt=media&token=1b05aece-c826-4e54-918e-438665b5ef2d",
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F23.jpg?alt=media&token=7f90fa24-ae2a-44de-9948-38122068a7a4",
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F24.jpg?alt=media&token=10ead3d2-42cc-430a-b37c-b3c8db90b427",
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F25.jpg?alt=media&token=6e97979a-a944-447a-a056-ff9d0263ae61",
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F26.jpg?alt=media&token=55179be9-06e2-4e57-8e90-55876ed58344",
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F27.jpg?alt=media&token=cc0a6dbe-1144-46fc-8c26-0c8a24d7a065",
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F28.jpg?alt=media&token=75883a6b-189f-4b7f-b1ef-9b9572c631ed",
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F29.jpg?alt=media&token=7cc8c59c-1b6c-4d40-be4c-e2c115c18587",
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F30.jpg?alt=media&token=d4d8c827-75bb-4adb-bf8f-025ade23b5c1",
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F31.jpg?alt=media&token=46a05fa8-ff32-4091-8d46-a5cb066f7fc6",
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F32.jpg?alt=media&token=d3b3b316-cf8f-426d-ba03-e925fb03c1f1",
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F33.jpg?alt=media&token=c6676598-c4eb-4d52-a38e-64cf9cbdd527",
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F34.jpg?alt=media&token=9ea6a49c-4658-4386-a4d1-d39189452b9b",
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F35.jpg?alt=media&token=d91f3e96-2347-4b0e-a5a8-c0f0c652617f",
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F36.jpg?alt=media&token=16621100-a151-419a-abe0-9ab25c08980d",
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F37.jpg?alt=media&token=f56359cf-75b9-47a5-b5cc-e20720e88d75",
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F38.jpg?alt=media&token=caab473e-4884-4863-96ad-4a0c6698fd73",
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F39.jpg?alt=media&token=cd9155e2-ba7f-4e2f-b26a-9143af07378c",
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F40.jpg?alt=media&token=ed404c66-a48e-45d4-b4d8-9bcbb43d5e99",
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F41.jpg?alt=media&token=269632aa-afad-49a4-ae22-573a4eabfaba",
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F42.jpg?alt=media&token=7666459b-78df-4a47-9a45-20666569a406",
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F43.jpg?alt=media&token=d4946bbc-ce18-4c40-9e42-fb189900f7be",
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F44.jpg?alt=media&token=a02b68cd-c1db-4bc8-af56-c07f7a8beaf6",
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F45.jpg?alt=media&token=59e87423-e268-42f6-93cb-540c1dd0441d",
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F46.jpg?alt=media&token=3c1060a6-d534-4254-bad4-5e7c3ec74518",
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F47.jpg?alt=media&token=f9f97b1b-8c8d-4f12-8a96-10c782a9b28e",
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F48.jpg?alt=media&token=90b1aec2-330d-40f7-80f1-da34ff20bc6a",
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F49.jpg?alt=media&token=1a805c54-4668-4df4-9e78-7b79ebca895d",
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F50.jpg?alt=media&token=9e2278cc-ddea-49cb-8089-54708121deb5",
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F51.jpg?alt=media&token=37ff736d-49b3-4a0a-858a-cad656d62d0b",
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F52.jpg?alt=media&token=3078c0ed-88d5-4bbb-a576-5abcc3103e68",
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F53.jpg?alt=media&token=bedb5b0f-2157-47c2-a5cd-111c08793996",
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F54.jpg?alt=media&token=a360dd2b-7e15-48bb-9822-0b653bdcb3c3",
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F55.jpg?alt=media&token=be5756de-92af-4118-929d-2bc470c40fad",
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F56.jpg?alt=media&token=f46d0f46-7b72-4da3-908e-06715d7409e5",
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F57.jpg?alt=media&token=78389542-6850-47ed-9f07-49f9ebe930a0",
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F58.jpg?alt=media&token=fe0974e2-a18c-4dd9-937a-fa6c0c6a5679",
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F59.jpg?alt=media&token=46f3fdb4-5fa2-4297-9185-8041721c7240",
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F60.jpg?alt=media&token=c94d21f3-437d-413b-b36b-477a381336cc",
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F61.jpg?alt=media&token=48ae4b01-4969-4f98-b254-523412a2bc8a",
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F62.jpg?alt=media&token=33e59068-bf10-4efd-ac5e-9f19ec37bf19",
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F63.jpg?alt=media&token=4f3f9830-6e80-4998-9852-9591689154e0",
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F64.jpg?alt=media&token=7e71470a-b079-4d81-ba0b-1c7f09a8f24c",
    "https://firebasestorage.googleapis.com/v0/b/loktantravani-2d159.firebasestorage.app/o/editions%2F2026-annual%2Fpages%2F65.jpg?alt=media&token=dfa788b7-d054-49cf-aff2-048bd15de227",
  ],
};
