import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import axios from 'axios';
import ProductCard from './ProductCard';
import vas from '../assets/vas.png';
import guci from '../assets/guci.png';
import priuk from '../assets/priuk.png';
import kendi from '../assets/kendi.png';
import pir from '../assets/pir.png';
import len from '../assets/len.png';

function Home() {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [products, setProducts] = useState([]);
    const [allProducts, setAllProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Mapping gambar dari assets (produk lama)
    const imageMap = {
        'vas.png': vas,
        'guci.png': guci,
        'priuk.png': priuk,
        'kendi.png': kendi,
        'pir.png': pir,
        'len.png': len
    };

    // Function untuk get URL gambar (hybrid: assets + backend)
    const getImageUrl = (imageName) => {
        if (imageMap[imageName]) {
            return imageMap[imageName];
        }
        return `http://localhost:3000/images/products/${imageName}`;
    };

    // Ambil user data & fetch products saat halaman dimuat
    useEffect(() => {
        const fetchData = async () => {
            try {
                // Cek user & token
                const userData = localStorage.getItem('user');
                const token = localStorage.getItem('token');

                if (!userData || !token) {
                    navigate('/');
                    return;
                }

                setUser(JSON.parse(userData));

                // Fetch products
                const productsResponse = await axios.get('http://localhost:3000/products', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });

                // Fetch categories
                const categoriesResponse = await axios.get('http://localhost:3000/categories', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });

                if (productsResponse.data.success && categoriesResponse.data.success) {
                    const productsWithImages = productsResponse.data.data.map(product => ({
                        id: product.id,
                        nama: product.name,
                        harga: parseFloat(product.price),
                        deskripsi: product.description || `${product.name} berkualitas tinggi`,
                        gambar: getImageUrl(product.image_name),
                        category_id: product.category_id
                    }));

                    setAllProducts(productsWithImages);
                    setProducts(productsWithImages);
                    setCategories(categoriesResponse.data.data);
                }

                setLoading(false);

            } catch (err) {
                console.error('Error:', err);
                if (err.response?.status === 401) {
                    setError('Session habis. Silakan login ulang.');
                    setTimeout(() => {
                        localStorage.clear();
                        navigate('/');
                    }, 2000);
                } else {
                    setError('Gagal mengambil data');
                }
                setLoading(false);
            }
        };

        fetchData();
    }, [navigate]);

    // Filter produk berdasarkan kategori
    const handleCategoryClick = (categoryId) => {
        setSelectedCategory(categoryId);
        
        if (categoryId === null) {
            setProducts(allProducts);
        } else {
            const filtered = allProducts.filter(p => p.category_id === categoryId);
            setProducts(filtered);
        }
    };

    // FUNGSI HAPUS PRODUK - TAMBAHAN INI
    const handleDeleteProduct = async (productId) => {
        try {
            const token = localStorage.getItem('token');
            
            const response = await axios.delete(
                `http://localhost:3000/products/${productId}`,
                {
                    headers: { 'Authorization': `Bearer ${token}` }
                }
            );

            if (response.data.success) {
                alert('Produk berhasil dihapus!');
                
                // Refresh data produk
                const productsResponse = await axios.get('http://localhost:3000/products', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });

                if (productsResponse.data.success) {
                    const productsWithImages = productsResponse.data.data.map(product => ({
                        id: product.id,
                        nama: product.name,
                        harga: parseFloat(product.price),
                        deskripsi: product.description || `${product.name} berkualitas tinggi`,
                        gambar: getImageUrl(product.image_name),
                        category_id: product.category_id
                    }));

                    setAllProducts(productsWithImages);
                    
                    // Filter ulang sesuai kategori yang aktif
                    if (selectedCategory === null) {
                        setProducts(productsWithImages);
                    } else {
                        const filtered = productsWithImages.filter(p => p.category_id === selectedCategory);
                        setProducts(filtered);
                    }
                }
            }
        } catch (err) {
            console.error('Delete error:', err);
            if (err.response?.status === 400) {
                alert(err.response.data.message);
            } else {
                alert('Gagal menghapus produk');
            }
        }
    };

    // Logout
    const handleLogout = async () => {
        try {
            const refreshToken = localStorage.getItem('refreshToken');
            
            if (refreshToken) {
                await axios.post('http://localhost:3000/auth/logout', {
                    refreshToken: refreshToken
                });
            }
        } catch (err) {
            console.error('Logout error:', err);
        } finally {
            localStorage.removeItem('token');
            localStorage.removeItem('refreshToken');
            localStorage.removeItem('user');
            navigate('/');
        }
    };

    // Loading state
    if (loading) {
        return (
            <div style={styles.container}>
                <div style={styles.loadingContainer}>
                    <p style={styles.loadingText}>Loading...</p>
                </div>
            </div>
        );
    }

    // Error state
    if (error) {
        return (
            <div style={styles.container}>
                <div style={styles.errorContainer}>
                    <p style={styles.errorText}>{error}</p>
                </div>
            </div>
        );
    }

    // Tampilan produk
    return (
        <div style={styles.container}>
            {user && (
                <div style={styles.welcomeBanner}>
                    <p style={styles.welcomeText}>
                        Selamat datang <strong>{user.username}</strong>, Anda login sebagai <strong>{user.role}</strong>
                    </p>
                </div>
            )}

            <div style={styles.header}>
                <h1 style={styles.title}>Produk Gerabah Jaya</h1>
                <div style={styles.buttonGroup}>
                    {user && user.role === 'admin' && (
                        <button onClick={() => navigate('/add-product')} style={styles.addBtn}>
                            + Tambah Produk
                        </button>
                    )}
                    <button onClick={handleLogout} style={styles.logoutBtn}>
                        Logout
                    </button>
                </div>
            </div>
            
            <p style={styles.subtitle}>Koleksi Gerabah Berkualitas Dari Pengrajin Lokal</p>
            
            {/* Tab Kategori */}
            <div style={styles.categoryTabs}>
                <button
                    onClick={() => handleCategoryClick(null)}
                    style={{
                        ...styles.categoryTab,
                        ...(selectedCategory === null ? styles.categoryTabActive : {})
                    }}
                >
                    Semua
                </button>
                {categories.map(category => (
                    <button
                        key={category.id}
                        onClick={() => handleCategoryClick(category.id)}
                        style={{
                            ...styles.categoryTab,
                            ...(selectedCategory === category.id ? styles.categoryTabActive : {})
                        }}
                    >
                        {category.name === 'Peralatan rumah tangga' ? 'Peralatan' : category.name}
                    </button>
                ))}
            </div>
            
            {/* Grid Produk - UPDATE INI */}
            <div style={styles.grid}>
                {products.length > 0 ? (
                    products.map((product) => (
                        <ProductCard
                            key={product.id}
                            id={product.id}
                            gambar={product.gambar}
                            nama={product.nama}
                            harga={product.harga}
                            deskripsi={product.deskripsi}
                            isAdmin={user && user.role === 'admin'}
                            onDelete={handleDeleteProduct}
                        />
                    ))
                ) : (
                    <p style={styles.noProducts}>Tidak ada produk dalam kategori ini</p>
                )}
            </div>
        </div>
    );
}

const styles = {
    container: {
        backgroundColor: '#f5f0e8',
        minHeight: '100vh',
        padding: '20px'
    },
    loadingContainer: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '60vh'
    },
    loadingText: {
        fontSize: '1.5em',
        color: '#8B4513'
    },
    errorContainer: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '60vh'
    },
    errorText: {
        fontSize: '1.2em',
        color: '#dc3545'
    },
    welcomeBanner: {
        backgroundColor: '#8B4513',
        color: 'white',
        padding: '15px 30px',
        borderRadius: '10px',
        maxWidth: '1200px',
        margin: '0 auto 30px',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
    },
    welcomeText: {
        margin: 0,
        fontSize: '1.1em',
        textAlign: 'center',
        letterSpacing: '0.5px'
    },
    header: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        maxWidth: '1200px',
        margin: '0 auto 20px',
        gap: '20px'
    },
    title: {
        fontSize: '2.5em',
        color: '#8B4513',
        fontWeight: 'bold',
        margin: 0
    },
    buttonGroup: {
        display: 'flex',
        gap: '10px',
        alignItems: 'center'
    },
    addBtn: {
        padding: '12px 20px',
        backgroundColor: '#8B4513',
        color: 'white',
        border: 'none',
        borderRadius: '8px',
        fontSize: '14px',
        fontWeight: '600',
        cursor: 'pointer',
        whiteSpace: 'nowrap',
        transition: 'background-color 0.3s'
    },
    logoutBtn: {
        padding: '12px 24px',
        backgroundColor: '#dc3545',
        color: 'white',
        border: 'none',
        borderRadius: '8px',
        fontSize: '14px',
        fontWeight: '600',
        cursor: 'pointer',
        whiteSpace: 'nowrap'
    },
    subtitle: {
        textAlign: 'center',
        fontSize: '1.2em',
        color: '#666',
        marginBottom: '30px',
        maxWidth: '1200px',
        margin: '0 auto 30px'
    },
    categoryTabs: {
        display: 'flex',
        justifyContent: 'center',
        gap: '15px',
        marginBottom: '40px',
        flexWrap: 'wrap',
        maxWidth: '1200px',
        margin: '0 auto 40px'
    },
    categoryTab: {
        padding: '10px 24px',
        fontSize: '14px',
        fontWeight: '500',
        color: '#666',
        backgroundColor: 'white',
        border: '2px solid #ddd',
        borderRadius: '25px',
        cursor: 'pointer',
        transition: 'all 0.3s',
        whiteSpace: 'nowrap'
    },
    categoryTabActive: {
        color: 'white',
        backgroundColor: '#8B4513',
        borderColor: '#8B4513',
        fontWeight: '600'
    },
    grid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '30px',
        maxWidth: '1200px',
        margin: '0 auto'
    },
    noProducts: {
        textAlign: 'center',
        fontSize: '1.2em',
        color: '#666',
        gridColumn: '1 / -1',
        marginTop: '50px'
    }
};

export default Home;