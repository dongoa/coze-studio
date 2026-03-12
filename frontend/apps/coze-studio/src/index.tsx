/*
 * Copyright 2025 coze-dev Authors
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import { createRoot } from 'react-dom/client';
import { initI18nInstance } from '@coze-arch/i18n/raw';
import { dynamicImportMdBoxStyle } from '@coze-arch/bot-md-box-adapter/style';
import { pullFeatureFlags, type FEATURE_FLAGS } from '@coze-arch/bot-flags';

import { App } from './app';
import './global.less';
import './index.less';

const normalizeImageUrl = (url?: string) => {
  if (!url) {
    return url;
  }

  if (typeof window === 'undefined') {
    return url;
  }

  try {
    const parsedUrl = new URL(url, window.location.origin);
    const isLocalStoragePath =
      parsedUrl.pathname.startsWith('/localstorage') ||
      parsedUrl.pathname.startsWith('/local_storage');
    const isLocalHost =
      parsedUrl.hostname === 'localhost' || parsedUrl.hostname === '127.0.0.1';

    if (isLocalStoragePath && isLocalHost) {
      const normalizedPath = parsedUrl.pathname.startsWith('/localstorage')
        ? parsedUrl.pathname.replace('/localstorage', '/local_storage')
        : parsedUrl.pathname;
      return `${window.location.protocol}//${window.location.host}${normalizedPath}${parsedUrl.search}${parsedUrl.hash}`;
    }

    if (
      window.location.protocol === 'https:' &&
      parsedUrl.protocol === 'http:'
    ) {
      parsedUrl.protocol = 'https:';
      return parsedUrl.toString();
    }

    return parsedUrl.toString();
  } catch {
    return url;
  }
};

const normalizeImageAttributes = (element: Element) => {
  if (
    !(element instanceof HTMLImageElement) &&
    !(element instanceof HTMLSourceElement)
  ) {
    return;
  }

  const src = element.getAttribute('src');
  const normalizedSrc = normalizeImageUrl(src || undefined);
  if (normalizedSrc && normalizedSrc !== src) {
    element.setAttribute('src', normalizedSrc);
  }

  const srcset = element.getAttribute('srcset');
  if (!srcset) {
    return;
  }

  const normalizedSrcset = srcset
    .split(',')
    .map(part => part.trim())
    .filter(Boolean)
    .map(part => {
      const [urlPart, ...rest] = part.split(/\s+/);
      const normalizedUrl = normalizeImageUrl(urlPart);
      return [normalizedUrl || urlPart, ...rest].join(' ');
    })
    .join(', ');

  if (normalizedSrcset !== srcset) {
    element.setAttribute('srcset', normalizedSrcset);
  }
};

const observeImageUrlNormalization = () => {
  const normalizeTree = (root: ParentNode) => {
    if (!('querySelectorAll' in root)) {
      return;
    }
    (root as ParentNode)
      .querySelectorAll('img,source')
      .forEach(node => normalizeImageAttributes(node));
  };

  normalizeTree(document);

  const observer = new MutationObserver(mutations => {
    mutations.forEach(mutation => {
      if (mutation.type === 'attributes') {
        normalizeImageAttributes(mutation.target as Element);
        return;
      }

      mutation.addedNodes.forEach(node => {
        if (!(node instanceof Element)) {
          return;
        }
        normalizeImageAttributes(node);
        normalizeTree(node);
      });
    });
  });

  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['src', 'srcset'],
    childList: true,
    subtree: true,
  });
};

const initFlags = () => {
  pullFeatureFlags({
    timeout: 1000 * 4,
    fetchFeatureGating: () => Promise.resolve({} as unknown as FEATURE_FLAGS),
  });
};

const main = () => {
  // Initialize the value of the function switch
  initFlags();
  // Initialize i18n
  initI18nInstance({
    lng: (localStorage.getItem('i18next') ?? (IS_OVERSEA ? 'en' : 'zh-CN')) as
      | 'en'
      | 'zh-CN',
  });
  // Import mdbox styles dynamically
  dynamicImportMdBoxStyle();
  observeImageUrlNormalization();

  const $root = document.getElementById('root');
  if (!$root) {
    throw new Error('root element not found');
  }
  const root = createRoot($root);

  root.render(<App />);
};

main();
