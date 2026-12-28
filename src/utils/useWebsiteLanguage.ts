import { useEffect, useRef, useState } from "react";
import { homepageTranslations } from "../data/homepageTranslations";

import { snapshot } from "../snapshot";

export const WEBSITE_LANGUAGES = ([
  { value: "en", label: "English" },
  { value: "es", label: "Español" },
  { value: "fr", label: "Français" },
  { value: "hi", label: "हिन्दी" },
] as const).filter(({value})=>value==="en" || snapshot.sections.languages?.[value] !== false);

type WebsiteLanguage = (typeof WEBSITE_LANGUAGES)[number]["value"];
type PreviousTranslation = { original: string; translated: string };

const STORAGE_KEY = "kingasterisk-website-language";
const TEXT_ATTRIBUTES = ["aria-label", "aria-description", "alt", "placeholder", "title"];
const EXCLUDED = '[translate="no"], script, style, svg, code';

function getInitialLanguage(): WebsiteLanguage {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return WEBSITE_LANGUAGES.find(({ value }) => value === saved)?.value ?? "en";
  } catch {
    return "en";
  }
}

export function useWebsiteLanguage() {
  const [language, setLanguage] = useState<WebsiteLanguage>(getInitialLanguage);
  const originalText = useRef(new WeakMap<Text, PreviousTranslation>());
  const originalAttributes = useRef(new WeakMap<Element, Map<string, PreviousTranslation>>());

  useEffect(() => {
    const root = document.getElementById("root");
    if (!root) return;
    const dictionary: Record<string, string> = language === "en" ? {} : homepageTranslations[language];

    function translate(value: string, previous?: PreviousTranslation) {
      const original = value === previous?.translated ? previous.original : value;
      const phrase = original.trim().replace(/\s+/g, " ");
      const translation = Object.prototype.hasOwnProperty.call(dictionary, phrase) ? dictionary[phrase] : undefined;
      const translated = translation ? original.replace(/\S[\s\S]*\S|\S/, () => translation) : original;
      return { original, translated };
    }

    function updateText(node: Text) {
      if (!node.parentElement || node.parentElement.closest(EXCLUDED)) return;
      const values = translate(node.data, originalText.current.get(node));
      if (values.original !== values.translated) originalText.current.set(node, values);
      else originalText.current.delete(node);
      // Update the existing text node so React still owns its position and lifecycle.
      if (node.data !== values.translated) node.data = values.translated;
    }

    function updateAttributes(element: Element) {
      if (element.closest(EXCLUDED)) return;
      const attributes = originalAttributes.current.get(element) ?? new Map<string, PreviousTranslation>();
      for (const attribute of TEXT_ATTRIBUTES) {
        const value = element.getAttribute(attribute);
        if (value === null) {
          attributes.delete(attribute);
          continue;
        }
        const values = translate(value, attributes.get(attribute));
        if (values.original !== values.translated) attributes.set(attribute, values);
        else attributes.delete(attribute);
        if (value !== values.translated) element.setAttribute(attribute, values.translated);
      }
      if (attributes.size) originalAttributes.current.set(element, attributes);
      else originalAttributes.current.delete(element);
    }

    function updateTree(node: Node) {
      if (node instanceof Text) {
        updateText(node);
        return;
      }
      if (!(node instanceof Element) || node.closest(EXCLUDED)) return;
      updateAttributes(node);
      const tree = document.createTreeWalker(node, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
        acceptNode: (child) => child instanceof Element && child.matches(EXCLUDED)
          ? NodeFilter.FILTER_REJECT
          : NodeFilter.FILTER_ACCEPT,
      });
      for (let child = tree.nextNode(); child; child = tree.nextNode()) {
        if (child instanceof Text) updateText(child);
        if (child instanceof Element) updateAttributes(child);
      }
    }

    document.documentElement.lang = language;
    updateTree(root);
    if (language === "en") return;

    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.type === "childList") mutation.addedNodes.forEach(updateTree);
        else if (mutation.target instanceof Text) updateText(mutation.target);
        else if (mutation.target instanceof Element) updateAttributes(mutation.target);
      }
    });
    observer.observe(root, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: TEXT_ATTRIBUTES });
    return () => observer.disconnect();
  }, [language]);

  function changeLanguage(value: string) {
    const selected = WEBSITE_LANGUAGES.find((option) => option.value === value);
    if (!selected) return;
    setLanguage(selected.value);
    try {
      localStorage.setItem(STORAGE_KEY, selected.value);
    } catch {
      // The current page can still switch languages when browser storage is disabled.
    }
  }

  return { language, changeLanguage };
}
