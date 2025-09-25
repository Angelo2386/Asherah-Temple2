import * as React from "react"

const MOBILE_BREAKPOINT = 768

export function useIsMobile() {
  const [isMobile, setIsMobile] = React.useState<boolean | undefined>(undefined)

  React.useEffect(() => {
    const checkMobile = () => {
      // Check both screen width and user agent for more accurate detection
      const screenWidth = window.innerWidth < MOBILE_BREAKPOINT
      const userAgent = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
      const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0
      
      // Debug logging
      console.log('Mobile Detection:', {
        screenWidth: window.innerWidth,
        isMobileWidth: screenWidth,
        userAgent: navigator.userAgent,
        isMobileUserAgent: userAgent,
        isTouchDevice,
        finalDecision: screenWidth || (userAgent && isTouchDevice)
      })
      
      // Consider mobile if screen is small OR it's a mobile user agent with touch
      return screenWidth || (userAgent && isTouchDevice)
    }

    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`)
    const onChange = () => {
      setIsMobile(checkMobile())
    }
    
    mql.addEventListener("change", onChange)
    setIsMobile(checkMobile())
    
    return () => mql.removeEventListener("change", onChange)
  }, [])

  return !!isMobile
}
