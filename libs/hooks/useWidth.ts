import { useEffect, useRef, useState } from 'react';

export const useWidth = <Element extends HTMLElement>(initial: number) => {
	const ref = useRef<Element>(null);
	const [width, setWidth] = useState(initial);

	useEffect(() => {
		if (!ref.current) return;
		const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
		observer.observe(ref.current);
		return () => observer.disconnect();
	}, []);

	return [ref, width] as const;
};
