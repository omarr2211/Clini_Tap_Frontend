import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import NProgress from 'nprogress';

const RouteProgress = () => {
  const location = useLocation();
  const timeoutRef = useRef(null);
  const prevPathRef = useRef(location.pathname + location.search);

  useEffect(() => {
    const currentPath = location.pathname + location.search;
    if (currentPath !== prevPathRef.current) {
      prevPathRef.current = currentPath;
      NProgress.start();
      
      // Scroll to top when route changes
      window.scrollTo(0, 0);
      
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => {
        NProgress.done();
      }, 350);
    }
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [location]);

  return null;
};

export default RouteProgress;


