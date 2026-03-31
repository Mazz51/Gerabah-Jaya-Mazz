import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';

function EditProduct() {
    const navigate = useNavigate();
    const { id } = useParams();
    const [user, setUser] = useState(null);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    
    const [formData, setFormData] = useState({
        name: '',
        category_id: '',
        price: '',
        description: ''
    });
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [currentImage, setCurrentImage] = useState('');

    useEffect(() => {
        const userData = localStorage.getItem('user');
        if (userData) {
            setUser(JSON.parse(userData));
        }
    }, []);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const token = localStorage.getItem('token');
                
                // Fetch categories
                const categoriesResponse = await axios.get('http://localhost:3000/categories', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                
                if (categoriesResponse.data.success) {
                    setCategories(categoriesResponse.data.data);
                }

                // Fetch product detail
                const productResponse = await axios.get(`http://localhost:3000/products/${id}`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });

                if (productResponse.data.success) {
                    const product = productResponse.data.data;
                    setFormData({
                        name: product.name,
                        category_id: product.category_id,
                        price: product.price,
                        description: product.description || ''
                    });
                    setCurrentImage(product.image_name);
                }
            } catch (err) {
                console.error('Error fetching data:', err);
                setError('Gagal mengambil data');
            }
        };

        fetchData();
    }, [id]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value
        });
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        
        if (file) {
            if (file.size > 5 * 1024 * 1024) {
                setError('Ukuran gambar maksimal 5MB');
                return;
            }

            const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
            if (!allowedTypes.includes(file.type)) {
                setError('Format gambar harus JPG, PNG, atau GIF');
                return;
            }

            setImageFile(file);
            
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result);
            };
            reader.readAsDataURL(file);
            setError('');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!formData.name || !formData.price || !formData.category_id) {
            setError('Nama, kategori, dan harga wajib diisi!');
            return;
        }

        setLoading(true);

        try {
            const token = localStorage.getItem('token');
            
            const formDataToSend = new FormData();
            formDataToSend.append('name', formData.name);
            formDataToSend.append('category_id', formData.category_id);
            formDataToSend.append('price', formData.price);
            formDataToSend.append('description', formData.description);
            
            if (imageFile) {
                formDataToSend.append('image', imageFile);
            }

            const response = await axios.put(
                `http://localhost:3000/products/${id}`,
                formDataToSend,
                {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'multipart/form-data'
                    }
                }
            );

            if (response.data.success) {
                alert('Produk berhasil diupdate!');
                navigate('/home');
            }

        } catch (err) {
            console.error('Error:', err);
            setError(err.response?.data?.message || 'Gagal mengupdate produk');
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = () => {
        navigate('/home');
    };

    const getImageUrl = (imageName) => {
        const assetsImages = ['vas.png', 'guci.png', 'priuk.png', 'kendi.png', 'pir.png', 'len.png'];
        if (assetsImages.includes(imageName)) {
            return `/src/assets/${imageName}`;
        }
        return `http://localhost:3000/images/products/${imageName}`;
    };

    return (
        <div style={styles.pageContainer}>
            {user && (
                <div style={styles.welcomeBanner}>
                    <p style={styles.welcomeText}>
                        Selamat datang <strong>{user.username}</strong>, Anda login sebagai <strong>{user.role}</strong>
                    </p>
                </div>
            )}

            <div style={styles.header}>
                <h1 style={styles.pageTitle}>Edit Produk</h1>
                <button onClick={handleCancel} style={styles.backButton}>
                    Kembali ke Home
                </button>
            </div>

            <div style={styles.formContainer}>
                {error && (
                    <div style={styles.errorBox}>
                        <p style={styles.errorText}>{error}</p>
                    </div>
                )}

                <form onSubmit={handleSubmit} style={styles.form}>
                    <div style={styles.formRow}>
                        <div style={styles.leftColumn}>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>
                                    Nama Produk <span style={styles.required}>*</span>
                                </label>
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleInputChange}
                                    style={styles.input}
                                />
                            </div>

                            <div style={styles.formGroup}>
                                <label style={styles.label}>
                                    Kategori <span style={styles.required}>*</span>
                                </label>
                                <select
                                    name="category_id"
                                    value={formData.category_id}
                                    onChange={handleInputChange}
                                    style={styles.select}
                                >
                                    <option value="">Pilih Kategori</option>
                                    {categories.map(cat => (
                                        <option key={cat.id} value={cat.id}>
                                            {cat.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div style={styles.formGroup}>
                                <label style={styles.label}>
                                    Harga (Rp) <span style={styles.required}>*</span>
                                </label>
                                <input
                                    type="number"
                                    name="price"
                                    value={formData.price}
                                    onChange={handleInputChange}
                                    style={styles.input}
                                    min="0"
                                />
                            </div>

                            <div style={styles.formGroup}>
                                <label style={styles.label}>Deskripsi Produk</label>
                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleInputChange}
                                    style={styles.textarea}
                                    rows="5"
                                />
                            </div>
                        </div>

                        <div style={styles.rightColumn}>
                            <div style={styles.uploadSection}>
                                <label style={styles.label}>
                                    Gambar Produk
                                </label>
                                
                                <div style={styles.uploadArea}>
                                    {imagePreview || currentImage ? (
                                        <div style={styles.previewContainer}>
                                            <img 
                                                src={imagePreview || getImageUrl(currentImage)} 
                                                alt="Preview" 
                                                style={styles.previewImage}
                                            />
                                            {imagePreview && (
                                                <button 
                                                    type="button"
                                                    onClick={() => {
                                                        setImageFile(null);
                                                        setImagePreview(null);
                                                    }}
                                                    style={styles.removeImageBtn}
                                                >
                                                    Batalkan Gambar Baru
                                                </button>
                                            )}
                                            {!imagePreview && (
                                                <p style={styles.currentImageText}>Gambar saat ini</p>
                                            )}
                                        </div>
                                    ) : (
                                        <div style={styles.uploadPlaceholder}>
                                            <div style={styles.uploadIconCircle}>
                                                <svg width="50" height="50" viewBox="0 0 24 24" fill="none" stroke="#8B4513" strokeWidth="2">
                                                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                                                    <circle cx="8.5" cy="8.5" r="1.5"/>
                                                    <polyline points="21 15 16 10 5 21"/>
                                                </svg>
                                            </div>
                                            <p style={styles.uploadText}>
                                                Klik untuk ganti gambar
                                            </p>
                                        </div>
                                    )}
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleImageChange}
                                        style={styles.fileInput}
                                    />
                                </div>
                                <p style={styles.hint}>Kosongkan jika tidak ingin mengganti gambar</p>
                            </div>
                        </div>
                    </div>

                    <div style={styles.buttonContainer}>
                        <button 
                            type="button" 
                            onClick={handleCancel}
                            style={styles.cancelButton}
                        >
                            Batal
                        </button>
                        <button 
                            type="submit" 
                            disabled={loading}
                            style={{
                                ...styles.submitButton,
                                ...(loading ? styles.submitButtonDisabled : {})
                            }}
                        >
                            {loading ? 'Menyimpan...' : 'Update Produk'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

const styles = {
    pageContainer: {
        backgroundColor: '#f5f0e8',
        minHeight: '100vh',
        padding: '20px'
    },
    welcomeBanner: {
        backgroundColor: '#8B4513',
        color: 'white',
        padding: '18px 35px',
        borderRadius: '12px',
        maxWidth: '1200px',
        margin: '0 auto 30px',
        boxShadow: '0 6px 15px rgba(139, 69, 19, 0.25)'
    },
    welcomeText: {
        margin: 0,
        fontSize: '1.1em',
        textAlign: 'center',
        letterSpacing: '0.3px'
    },
    header: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        maxWidth: '1200px',
        margin: '0 auto 30px',
        gap: '20px',
        flexWrap: 'wrap'
    },
    pageTitle: {
        fontSize: '2.3em',
        color: '#8B4513',
        fontWeight: '700',
        margin: 0
    },
    backButton: {
        padding: '13px 30px',
        backgroundColor: 'white',
        color: '#8B4513',
        border: '2px solid #8B4513',
        borderRadius: '10px',
        fontSize: '15px',
        fontWeight: '600',
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        boxShadow: '0 3px 8px rgba(0,0,0,0.1)',
        whiteSpace: 'nowrap'
    },
    formContainer: {
        maxWidth: '1200px',
        margin: '0 auto',
        backgroundColor: 'white',
        padding: '45px',
        borderRadius: '16px',
        boxShadow: '0 8px 25px rgba(0, 0, 0, 0.12)'
    },
    errorBox: {
        backgroundColor: '#f8d7da',
        border: '1px solid #f5c6cb',
        borderRadius: '10px',
        padding: '14px 20px',
        marginBottom: '25px'
    },
    errorText: {
        color: '#721c24',
        margin: 0,
        fontSize: '14px',
        fontWeight: '500'
    },
    form: {
        display: 'flex',
        flexDirection: 'column',
        gap: '30px'
    },
    formRow: {
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '45px'
    },
    leftColumn: {
        display: 'flex',
        flexDirection: 'column',
        gap: '24px'
    },
    rightColumn: {
        display: 'flex',
        flexDirection: 'column'
    },
    formGroup: {
        display: 'flex',
        flexDirection: 'column',
        gap: '10px'
    },
    label: {
        fontSize: '15px',
        fontWeight: '600',
        color: '#2c3e50'
    },
    required: {
        color: '#e74c3c',
        fontWeight: 'bold'
    },
    input: {
        padding: '14px 18px',
        fontSize: '15px',
        border: '2px solid #dfe6e9',
        borderRadius: '10px',
        outline: 'none',
        transition: 'border-color 0.3s ease',
        fontFamily: 'inherit',
        backgroundColor: 'white',
        color: '#2c3e50'
    },
    select: {
        padding: '14px 18px',
        fontSize: '15px',
        border: '2px solid #dfe6e9',
        borderRadius: '10px',
        outline: 'none',
        cursor: 'pointer',
        backgroundColor: 'white',
        color: '#2c3e50',
        fontFamily: 'inherit',
        transition: 'border-color 0.3s ease'
    },
    textarea: {
        padding: '14px 18px',
        fontSize: '15px',
        border: '2px solid #dfe6e9',
        borderRadius: '10px',
        outline: 'none',
        resize: 'vertical',
        fontFamily: 'inherit',
        lineHeight: '1.6',
        backgroundColor: 'white',
        color: '#2c3e50',
        transition: 'border-color 0.3s ease'
    },
    uploadSection: {
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        height: '100%'
    },
    uploadArea: {
        position: 'relative',
        border: '3px dashed #8B4513',
        borderRadius: '12px',
        padding: '30px',
        textAlign: 'center',
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        backgroundColor: '#fef9f5',
        minHeight: '400px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
    },
    uploadPlaceholder: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '18px'
    },
    uploadIconCircle: {
        width: '90px',
        height: '90px',
        borderRadius: '50%',
        backgroundColor: '#fff5ed',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: '5px'
    },
    uploadText: {
        fontSize: '17px',
        fontWeight: '600',
        color: '#8B4513',
        margin: 0
    },
    fileInput: {
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        opacity: 0,
        cursor: 'pointer'
    },
    previewContainer: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '20px',
        width: '100%'
    },
    previewImage: {
        width: '100%',
        maxWidth: '340px',
        height: '340px',
        objectFit: 'cover',
        borderRadius: '12px',
        border: '3px solid #dfe6e9',
        boxShadow: '0 6px 18px rgba(0,0,0,0.12)'
    },
    removeImageBtn: {
        padding: '11px 24px',
        backgroundColor: '#e74c3c',
        color: 'white',
        border: 'none',
        borderRadius: '8px',
        fontSize: '14px',
        fontWeight: '600',
        cursor: 'pointer',
        transition: 'background-color 0.3s ease',
        boxShadow: '0 4px 10px rgba(231, 76, 60, 0.25)'
    },
    currentImageText: {
        fontSize: '14px',
        color: '#636e72',
        margin: 0
    },
    hint: {
        fontSize: '13px',
        color: '#636e72',
        marginTop: '8px'
    },
    buttonContainer: {
        display: 'flex',
        gap: '18px',
        justifyContent: 'flex-end',
        paddingTop: '28px',
        borderTop: '2px solid #ecf0f1'
    },
    cancelButton: {
        padding: '15px 38px',
        fontSize: '16px',
        fontWeight: '600',
        color: '#636e72',
        backgroundColor: 'white',
        border: '2px solid #dfe6e9',
        borderRadius: '10px',
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        boxShadow: '0 3px 8px rgba(0,0,0,0.08)'
    },
    submitButton: {
        padding: '15px 38px',
        fontSize: '16px',
        fontWeight: '600',
        color: 'white',
        backgroundColor: '#8B4513',
        border: 'none',
        borderRadius: '10px',
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        boxShadow: '0 4px 12px rgba(139, 69, 19, 0.3)'
    },
    submitButtonDisabled: {
        backgroundColor: '#95a5a6',
        cursor: 'not-allowed',
        boxShadow: '0 3px 8px rgba(0,0,0,0.15)'
    }
};

export default EditProduct;