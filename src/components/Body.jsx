import React from 'react';
import Section1 from './section1';
import { useState,useEffect } from 'react';
import LoadingSpinner from './LoadingSpinner';
import UserBottomNavigation from './UserBottomNavigation';

function Body() {
      const [pageLoading, setPageLoading] = useState(true);
      
      useEffect(() => {
          const timer = setTimeout(() => setPageLoading(false), 1000);
          return () => clearTimeout(timer);
        }, []);

    if (pageLoading) {
    return (
        <LoadingSpinner />
    )}

    return (
            <div>
                <Section1/>
                <UserBottomNavigation/>
            </div>
    )
}

export default Body
