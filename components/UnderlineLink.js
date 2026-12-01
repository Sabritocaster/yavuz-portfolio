import Link from 'next/link';
import { Children, isValidElement } from 'react';

// Plain text of a link's children, e.g. <span>d</span>esign -> "design".
function textOf(children) {
    return Children.toArray(children)
        .map((child) => {
            if (typeof child === 'string' || typeof child === 'number') return String(child);
            if (isValidElement(child)) return textOf(child.props.children);
            return '';
        })
        .join('');
}

/**
 * A link whose underline disappears right → left on hover and reappears left → right.
 * With `reveal`, the line is hidden at rest and appears left → right on hover instead.
 *
 * The line is drawn by an invisible CSS copy of the text with a real underline, so it keeps
 * the browser's gaps around descenders (g, y, p…). A mask wipes that copy left and right.
 * The copy comes from `data-line`, so it is not part of the page text search engines read.
 */
export default function UnderlineLink({ children, className = '', reveal = false, ...props }) {
    return (
        <Link {...props} data-line={textOf(children).trim()} className={`ulink ${reveal ? 'ulink-reveal' : ''} ${className}`}>
            {children}
        </Link>
    );
}
