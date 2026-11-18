import React from 'react';

export const SkeletonBox = ({ width = '100%', height = '20px', borderRadius = '6px', style = {} }) => (
    <div
        className="skeleton-shimmer"
        style={{
            width,
            height,
            borderRadius,
            ...style
        }}
    />
);

export const CourseCardSkeleton = () => (
    <article
        style={{
            background: '#ffffff',
            borderRadius: '12px',
            border: '1px solid #e2e8f0',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            height: '100%'
        }}
    >
        <div style={{ width: '100%', paddingTop: '56.25%', position: 'relative' }}>
            <div className="skeleton-shimmer" style={{ position: 'absolute', inset: 0, borderRadius: 0 }} />
        </div>
        <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <SkeletonBox width="20px" height="20px" borderRadius="4px" />
                <SkeletonBox width="110px" height="14px" />
            </div>
            <SkeletonBox width="90%" height="20px" />
            <SkeletonBox width="70%" height="20px" />
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '16px' }}>
                <SkeletonBox width="80px" height="16px" />
                <SkeletonBox width="60px" height="16px" />
            </div>
        </div>
    </article>
);

export const CourseDetailsSkeleton = () => (
    <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '36px 20px', display: 'flex', flexDirection: 'column', gap: '32px' }}>
        <div className="skeleton-shimmer" style={{ height: '220px', borderRadius: '16px' }} />
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 340px', gap: '36px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                <SkeletonBox height="320px" borderRadius="12px" />
                <SkeletonBox height="240px" borderRadius="12px" />
                <SkeletonBox height="180px" borderRadius="12px" />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <SkeletonBox height="280px" borderRadius="12px" />
            </div>
        </div>
    </div>
);

export const WatchLessonSkeleton = () => (
    <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '36px 20px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
        <SkeletonBox width="260px" height="32px" borderRadius="8px" />
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 340px', gap: '28px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ width: '100%', paddingTop: '56.25%', position: 'relative' }}>
                    <div className="skeleton-shimmer" style={{ position: 'absolute', inset: 0, borderRadius: '12px' }} />
                </div>
                <SkeletonBox width="60%" height="28px" />
                <SkeletonBox width="90%" height="18px" />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <SkeletonBox height="48px" borderRadius="8px" />
                <SkeletonBox height="56px" borderRadius="8px" />
                <SkeletonBox height="56px" borderRadius="8px" />
                <SkeletonBox height="56px" borderRadius="8px" />
                <SkeletonBox height="56px" borderRadius="8px" />
            </div>
        </div>
    </div>
);
