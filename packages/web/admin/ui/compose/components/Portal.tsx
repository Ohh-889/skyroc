/* eslint-disable react-hooks/exhaustive-deps */
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

interface PortalProps {
  /** Whether to create the container if missing. 是否在容器不存在时自动创建 */
  autoCreate?: boolean;
  children: ReactNode;
  /** Container ID or CSS selector. 容器 ID 或 CSS 选择器 */
  container: string | HTMLElement;

  /** Fallback content when the container is missing. 容器不存在时的回退内容 */
  fallback?: ReactNode;
  /** Tag name for an automatically created container. 自动创建时的标签名 */
  tagName?: keyof HTMLElementTagNameMap;
}

const Portal = (props: PortalProps) => {
  const { autoCreate = false, children, container, fallback = null, tagName = 'div' } = props;

  const [targetElement, setTargetElement] = useState<HTMLElement | null>(null);

  const createdElementRef = useRef<HTMLElement | null>(null);

  function findTargetElement() {
    let element: HTMLElement | null = null;

    // Accept an HTMLElement directly. 支持直接传入 HTMLElement
    if (container instanceof HTMLElement) {
      element = container;
    }
    // Resolve an ID such as #id. 支持 ID（#id）
    else if (typeof container === 'string') {
      if (container.startsWith('#')) {
        element = document.getElementById(container.slice(1));
      }
      // Resolve a CSS selector. 支持 CSS 选择器
      else {
        element = document.querySelector<HTMLElement>(container);
      }
    }

    // Create the container automatically. 自动创建容器
    if (!element && autoCreate && typeof container === 'string') {
      element = document.createElement(tagName);
      element.id = container.startsWith('#') ? container.slice(1) : container;
      document.body.appendChild(element);
      createdElementRef.current = element;
    }

    setTargetElement(element);
  }

  useEffect(() => {
    findTargetElement();

    // Remove the automatically created element during cleanup. 清理：移除自动创建的元素
    return () => {
      if (createdElementRef.current) {
        document.body.removeChild(createdElementRef.current);
        createdElementRef.current = null;
      }
    };
  }, []);

  // Render fallback content if the container is missing. 容器不存在时渲染回退内容
  if (!targetElement) {
    return fallback;
  }

  return createPortal(children, targetElement);
};

export default Portal;
