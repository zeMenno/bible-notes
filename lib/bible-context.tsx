"use client";

import { createContext, useContext, ReactNode, useState, useCallback } from "react";
import { fromUSFMReference } from "@/lib/utils";

// Mock Bible verses for demo purposes when API key is not available
const MOCK_VERSES: Record<string, string> = {
  "JHN.3.16": "For God so loved the world that he gave his one and only Son, that whoever believes in him shall not perish but have eternal life.",
  "GEN.1.1": "In the beginning God created the heavens and the earth.",
  "PSA.23.1": "The Lord is my shepherd, I lack nothing.",
  "PSA.23.1-6": "The Lord is my shepherd, I lack nothing. He makes me lie down in green pastures, he leads me beside quiet waters, he refreshes my soul. He guides me along the right paths for his name's sake. Even though I walk through the darkest valley, I will fear no evil, for you are with me; your rod and your staff, they comfort me. You prepare a table before me in the presence of my enemies. You anoint my head with oil; my cup overflows. Surely your goodness and love will follow me all the days of my life, and I will dwell in the house of the Lord forever.",
  "ROM.8.28": "And we know that in all things God works for the good of those who love him, who have been called according to his purpose.",
  "PHP.4.13": "I can do all this through him who gives me strength.",
  "JER.29.11": "For I know the plans I have for you, declares the Lord, plans to prosper you and not to harm you, plans to give you hope and a future.",
  "PRO.3.5": "Trust in the Lord with all your heart and lean not on your own understanding.",
  "PRO.3.5-6": "Trust in the Lord with all your heart and lean not on your own understanding; in all your ways submit to him, and he will make your paths straight.",
  "ISA.40.31": "But those who hope in the Lord will renew their strength. They will soar on wings like eagles; they will run and not grow weary, they will walk and not be faint.",
  "MAT.28.19": "Therefore go and make disciples of all nations, baptizing them in the name of the Father and of the Son and of the Holy Spirit.",
  "MAT.28.19-20": "Therefore go and make disciples of all nations, baptizing them in the name of the Father and of the Son and of the Holy Spirit, and teaching them to obey everything I have commanded you. And surely I am with you always, to the very end of the age.",
  "JHN.14.6": "Jesus answered, I am the way and the truth and the life. No one comes to the Father except through me.",
  "ROM.3.23": "For all have sinned and fall short of the glory of God.",
  "ROM.6.23": "For the wages of sin is death, but the gift of God is eternal life in Christ Jesus our Lord.",
  "EPH.2.8-9": "For it is by grace you have been saved, through faith—and this is not from yourselves, it is the gift of God— not by works, so that no one can boast.",
  "HEB.11.1": "Now faith is confidence in what we hope for and assurance about what we do not see.",
  "1JN.1.9": "If we confess our sins, he is faithful and just and will forgive us our sins and purify us from all unrighteousness.",
  "GAL.5.22-23": "But the fruit of the Spirit is love, joy, peace, forbearance, kindness, goodness, faithfulness, gentleness and self-control. Against such things there is no law.",
  "JOS.1.9": "Have I not commanded you? Be strong and courageous. Do not be afraid; do not be discouraged, for the Lord your God will be with you wherever you go.",
  "2TI.3.16": "All Scripture is God-breathed and is useful for teaching, rebuking, correcting and training in righteousness.",
};

interface BibleContextType {
  hasApiKey: boolean;
  getPassage: (reference: string) => { content: string | null; loading: boolean; error: string | null };
}

const BibleContext = createContext<BibleContextType | null>(null);

export function useBibleContext() {
  const context = useContext(BibleContext);
  if (!context) {
    throw new Error("useBibleContext must be used within BibleProvider");
  }
  return context;
}

interface BibleProviderProps {
  children: ReactNode;
  apiKey?: string;
}

// Custom hook to fetch passages (mock implementation)
export function useMockPassage(reference: string) {
  const [loading] = useState(false);
  
  // Try exact match first, then partial matches
  let content = MOCK_VERSES[reference];
  
  if (!content && reference) {
    // Try to find a partial match (e.g., for verse ranges)
    const baseRef = reference.split("-")[0];
    content = MOCK_VERSES[baseRef];
    
    // If still not found, try to find any verse from the same chapter
    if (!content) {
      const [book, chapter] = reference.split(".");
      const chapterPrefix = `${book}.${chapter}`;
      const matchingKey = Object.keys(MOCK_VERSES).find(key => key.startsWith(chapterPrefix));
      if (matchingKey) {
        content = MOCK_VERSES[matchingKey];
      }
    }
  }
  
  return {
    passage: content ? { content } : null,
    loading,
    error: content ? null : "Verse not found in demo mode. Try John 3:16 or Psalm 23:1-6",
  };
}

export function BibleProvider({ children, apiKey }: BibleProviderProps) {
  const hasApiKey = Boolean(apiKey && apiKey.length > 0);

  const getPassage = useCallback((reference: string) => {
    const content = MOCK_VERSES[reference] || null;
    return {
      content,
      loading: false,
      error: content ? null : "Verse not found",
    };
  }, []);

  return (
    <BibleContext.Provider value={{ hasApiKey, getPassage }}>
      {children}
    </BibleContext.Provider>
  );
}

