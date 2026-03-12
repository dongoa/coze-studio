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

import { type FC, type CSSProperties } from 'react';

import classnames from 'classnames';
import { Image } from '@coze-arch/coze-design';

import styles from './node-icon-outlined.module.less';

export const normalizeImageUrl = (url?: string) => {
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

export interface NodeIconOutlinedProps {
  borderRadius?: CSSProperties['borderRadius'];
  size?: number;
  icon?: string;
  hideOutline?: boolean;
  outlineColor?: string;
  style?: CSSProperties;
  className?: string;
}
export const NodeIconOutlined: FC<NodeIconOutlinedProps> = ({
  icon,
  size = 18,
  hideOutline,
  borderRadius = 'var(--coze-3)',
  outlineColor = 'var(--coz-stroke-primary)',
  className,
  style,
}) => (
  <div
    className={classnames(className, styles['node-icon-wrapper'])}
    style={{ borderRadius, width: size, height: size, ...style }}
  >
    <Image
      className={styles['node-icon']}
      style={{ borderRadius }}
      width={size}
      height={size}
      src={normalizeImageUrl(icon)}
      preview={false}
    />
    {hideOutline ? null : (
      <div
        className={styles['node-icon-border']}
        style={{
          borderRadius,
          boxShadow: `inset 0 0 0 1px ${outlineColor}`,
        }}
      ></div>
    )}
  </div>
);
