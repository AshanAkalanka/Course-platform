import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FiBookOpen, FiLayers, FiAward } from 'react-icons/fi';
import api, { getErrorMessage } from '../api/axios';
import Alert from '../components/Alert';
import CourseCard from '../components/CourseCard';
import MaterialIcon from '../components/MaterialIcon';
import CustomSelect from '../components/CustomSelect';
import { CourseCardSkeleton } from '../components/Skeleton';

const initialFilters = { search: '', category: '', level: '' };

const Courses = () => {
    const location = useLocation();
    const incomingSearch = location.state?.search || '';
    const incomingCategory = location.state?.category || '';
    const [allCourses, setAllCourses] = useState([]);
    const [categories, setCategories] = useState([]);
    const [filters, setFilters] = useState({ ...initialFilters, search: incomingSearch, category: incomingCategory });
    const [sort, setSort] = useState('catalog');
    const [view, setView] = useState('grid');
    const [errorMessage, setErrorMessage] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadCourses = async () => {
            setLoading(true);
            try {
                const [coursesResponse, categoriesResponse] = await Promise.all([
                    api.get('/courses'),
                    api.get('/courses/categories')
                ]);
                setAllCourses(coursesResponse.data);
                setCategories(categoriesResponse.data);
                setErrorMessage('');
            } catch (error) {
                setErrorMessage(getErrorMessage(error));
            } finally {
                setLoading(false);
            }
        };

        void loadCourses();
    }, []);

    useEffect(() => {
        setFilters((current) => ({ ...current, search: incomingSearch, category: incomingCategory }));
    }, [incomingSearch, incomingCategory]);

    const levels = useMemo(() => {
        const standard = ['Beginner', 'Intermediate', 'Advanced', 'All Levels'];
        const existing = allCourses.map((course) => course.level).filter(Boolean);
        return [...new Set([...existing, ...standard])];
    }, [allCourses]);

    const visibleCourses = useMemo(() => {
        const search = filters.search.trim().toLowerCase();
        const filtered = allCourses.filter((course) => {
            const searchableText = [course.title, course.description, course.category, course.level]
                .filter(Boolean)
                .join(' ')
                .toLowerCase();
            return (!search || searchableText.includes(search))
                && (!filters.category || course.category?.trim().toLowerCase() === filters.category.trim().toLowerCase())
                && (!filters.level || course.level?.trim().toLowerCase() === filters.level.trim().toLowerCase());
        });

        return [...filtered].sort((first, second) => {
            if (sort === 'title-asc') return first.title.localeCompare(second.title);
            if (sort === 'title-desc') return second.title.localeCompare(first.title);
            if (sort === 'category') return (first.category || '').localeCompare(second.category || '');
            if (sort === 'level') return (first.level || '').localeCompare(second.level || '');
            return 0;
        });
    }, [allCourses, filters, sort]);

    const activeFilters = [
        filters.search && { key: 'search', label: `Search: ${filters.search}` },
        filters.category && { key: 'category', label: filters.category },
        filters.level && { key: 'level', label: filters.level }
    ].filter(Boolean);

    const handleChange = (event) => {
        setFilters((current) => ({ ...current, [event.target.name]: event.target.value }));
    };

    const clearFilter = (key) => {
        setFilters((current) => ({ ...current, [key]: '' }));
    };

    const resetFilters = () => {
        setFilters(initialFilters);
        setSort('catalog');
    };

    return (
        <main className="page catalog-page">
            <div className="page-header fade-up">
                <p className="eyebrow">Course catalog</p>
                <h1>Discover the right course for your next skill.</h1>
                <p className="page-subtitle">Search the live catalog, narrow it by category or level, and choose the view that works for you.</p>
            </div>

            <Alert type="error" message={errorMessage} />

            <div className="catalog-overview fade-up" aria-label="Catalog summary" style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                gap: '18px',
                marginBottom: '28px'
            }}>
                <div style={{
                    background: '#ffffff',
                    borderRadius: '16px',
                    border: '1px solid #e2e8f0',
                    padding: '20px 24px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '18px',
                    boxShadow: '0 2px 8px rgba(15, 23, 42, 0.04)',
                    transition: 'all 0.2s ease'
                }}>
                    <div style={{
                        width: '54px',
                        height: '54px',
                        borderRadius: '14px',
                        background: '#eff6ff',
                        border: '1px solid #bfdbfe',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0
                    }}>
                        <FiBookOpen size={24} color="#2563eb" />
                    </div>
                    <div>
                        <div style={{ fontSize: '1.9rem', fontWeight: 800, color: '#0f172a', lineHeight: 1 }}>
                            {allCourses.length}
                        </div>
                        <div style={{ fontSize: '0.92rem', fontWeight: 700, color: '#1e293b', marginTop: '4px' }}>
                            Courses Available
                        </div>
                        <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '2px' }}>
                            Comprehensive syllabus & labs
                        </div>
                    </div>
                </div>

                <div style={{
                    background: '#ffffff',
                    borderRadius: '16px',
                    border: '1px solid #e2e8f0',
                    padding: '20px 24px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '18px',
                    boxShadow: '0 2px 8px rgba(15, 23, 42, 0.04)',
                    transition: 'all 0.2s ease'
                }}>
                    <div style={{
                        width: '54px',
                        height: '54px',
                        borderRadius: '14px',
                        background: '#f5f3ff',
                        border: '1px solid #ddd6fe',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0
                    }}>
                        <FiLayers size={24} color="#7c3aed" />
                    </div>
                    <div>
                        <div style={{ fontSize: '1.9rem', fontWeight: 800, color: '#0f172a', lineHeight: 1 }}>
                            {categories.length}
                        </div>
                        <div style={{ fontSize: '0.92rem', fontWeight: 700, color: '#1e293b', marginTop: '4px' }}>
                            Learning Tracks
                        </div>
                        <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '2px' }}>
                            Frontend, Cloud, AI & Data
                        </div>
                    </div>
                </div>

                <div style={{
                    background: '#ffffff',
                    borderRadius: '16px',
                    border: '1px solid #e2e8f0',
                    padding: '20px 24px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '18px',
                    boxShadow: '0 2px 8px rgba(15, 23, 42, 0.04)',
                    transition: 'all 0.2s ease'
                }}>
                    <div style={{
                        width: '54px',
                        height: '54px',
                        borderRadius: '14px',
                        background: '#ecfdf5',
                        border: '1px solid #a7f3d0',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0
                    }}>
                        <FiAward size={24} color="#059669" />
                    </div>
                    <div>
                        <div style={{ fontSize: '1.9rem', fontWeight: 800, color: '#0f172a', lineHeight: 1 }}>
                            {levels.length || 4}
                        </div>
                        <div style={{ fontSize: '0.92rem', fontWeight: 700, color: '#1e293b', marginTop: '4px' }}>
                            Proficiency Levels
                        </div>
                        <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '2px' }}>
                            Beginner through Advanced
                        </div>
                    </div>
                </div>
            </div>

            <form className="filter-bar catalog-filter-panel fade-up" onSubmit={(event) => event.preventDefault()} style={{ borderRadius: '24px' }}>
                <div className="catalog-search-field" style={{ borderRadius: '9999px' }}>
                    <MaterialIcon name="search" />
                    <label className="sr-only" htmlFor="catalog-search">Search courses</label>
                    <input id="catalog-search" type="search" name="search" placeholder="Search titles, descriptions, categories, or levels" value={filters.search} onChange={handleChange} style={{ borderRadius: '9999px' }} />
                    {filters.search && <button type="button" aria-label="Clear search" onClick={() => clearFilter('search')} style={{ borderRadius: '50%' }}><MaterialIcon name="close" /></button>}
                </div>

                <div className="catalog-filter-grid">
                    <label>
                        <span>Category</span>
                        <CustomSelect
                            name="category"
                            value={filters.category}
                            onChange={handleChange}
                            placeholder="All categories"
                            options={[{ value: '', label: 'All categories' }, ...categories.map(c => ({ value: c, label: c }))]}
                        />
                    </label>
                    <label>
                        <span>Level</span>
                        <CustomSelect
                            name="level"
                            value={filters.level}
                            onChange={handleChange}
                            placeholder="All levels"
                            options={[{ value: '', label: 'All levels' }, ...levels.map(l => ({ value: l, label: l }))]}
                        />
                    </label>
                    <label>
                        <span>Sort by</span>
                        <CustomSelect
                            name="sort"
                            value={sort}
                            onChange={(event) => setSort(event.target.value)}
                            options={[
                                { value: 'catalog', label: 'Catalog order' },
                                { value: 'title-asc', label: 'Title A-Z' },
                                { value: 'title-desc', label: 'Title Z-A' },
                                { value: 'category', label: 'Category' },
                                { value: 'level', label: 'Level' }
                            ]}
                        />
                    </label>
                </div>

                <div className="catalog-filter-footer">
                    <div className="active-filter-list" aria-label="Active filters">
                        {activeFilters.length ? activeFilters.map((filter) => (
                            <button type="button" key={filter.key} onClick={() => clearFilter(filter.key)}>
                                {filter.label} <MaterialIcon name="close" />
                            </button>
                        )) : <span>No filters applied</span>}
                    </div>
                    <button className="catalog-reset" type="button" onClick={resetFilters} disabled={!activeFilters.length && sort === 'catalog'}>
                        <MaterialIcon name="restart_alt" /> Reset all
                    </button>
                </div>
            </form>

            <div className="catalog-results-toolbar">
                <div>
                    <p className="eyebrow">Available now</p>
                    <h2>{loading ? 'Loading courses...' : `${visibleCourses.length} course${visibleCourses.length === 1 ? '' : 's'} found`}</h2>
                </div>
                <div className="catalog-view-toggle" role="group" aria-label="Course view">
                    <button type="button" className={view === 'grid' ? 'active' : ''} onClick={() => setView('grid')} aria-label="Grid view" aria-pressed={view === 'grid'}><MaterialIcon name="grid_view" /></button>
                    <button type="button" className={view === 'list' ? 'active' : ''} onClick={() => setView('list')} aria-label="List view" aria-pressed={view === 'list'}><MaterialIcon name="view_agenda" /></button>
                </div>
            </div>

            <div
                className={`course-grid catalog-course-results ${view === 'list' ? 'catalog-list-view' : ''}`}
                style={view === 'list' ? { display: 'flex', flexDirection: 'column', gap: '20px', width: '100%' } : {}}
            >
                {loading ? (
                    Array.from({ length: 6 }).map((_, index) => <CourseCardSkeleton key={index} />)
                ) : visibleCourses.length ? (
                    visibleCourses.map((course, index) => <CourseCard key={course.id} course={course} index={index} view={view} />)
                ) : (
                    <div className="empty-state catalog-empty-state">
                        <MaterialIcon name="search_off" />
                        <h3>No matching courses</h3>
                        <p>Try a different search or clear the current filters.</p>
                        <button type="button" className="btn-primary" onClick={resetFilters}>Clear filters</button>
                    </div>
                )}
            </div>

            {!loading && allCourses.length === 0 && (
                <div className="catalog-browse-contact"><span>Looking for a course that is not listed?</span><Link to="/contact">Send a request <MaterialIcon name="arrow_forward" /></Link></div>
            )}
        </main>
    );
};

export default Courses;
