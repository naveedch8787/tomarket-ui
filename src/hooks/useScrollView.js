import { useRef } from "react";

export function useScrollView() {
  const ref = useRef(null);

  const scrollIntoView = (props) => {
    if (ref.current) {
      ref.current.scrollIntoView({
        behavior: "smooth",
        block: "center",
        ...props,
      });
    }
  };

  return { ref, scrollIntoView };
}
