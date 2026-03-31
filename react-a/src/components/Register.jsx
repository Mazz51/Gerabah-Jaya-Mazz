import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

function Register() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        fullname: '',
        username: '',
        email: '',
        password: '',
        confirmPassword: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        // Validasi
        if (!formData.fullname || !formData.username || !formData.email || !formData.password || !formData.confirmPassword) {
            setError('Semua field wajib diisi!');
            return;
        }

        if (formData.password.length < 6) {
            setError('Password minimal 6 karakter!');
            return;
        }

        if (formData.password !== formData.confirmPassword) {
            setError('Password dan Konfirmasi Password tidak cocok!');
            return;
        }

        // Validasi email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.email)) {
            setError('Format email tidak valid!');
            return;
        }

        setLoading(true);

        try {
            const response = await axios.post('http://localhost:3000/auth/register', {
                fullname: formData.fullname,
                username: formData.username,
                email: formData.email,
                password: formData.password
            });

            if (response.data.success) {
                alert('Registrasi berhasil! Silakan login.');
                navigate('/');
            }

        } catch (err) {
            setError(err.response?.data?.message || 'Registrasi gagal. Silakan coba lagi.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <main style={styles.main}>
            <div style={styles.registerContainer}>
                <h2 style={styles.title}>Daftar Akun Baru</h2>
                <p style={styles.subtitle}>Buat akun untuk mulai berbelanja</p>
                
                {error && <p style={styles.error}>{error}</p>}
                
                <form onSubmit={handleSubmit} style={styles.form}>
                    <input 
                        type="text" 
                        name="fullname"
                        placeholder="Nama Lengkap"
                        value={formData.fullname}
                        onChange={handleChange}
                        style={styles.input}
                        required
                    />
                    
                    <input 
                        type="text" 
                        name="username"
                        placeholder="Username"
                        value={formData.username}
                        onChange={handleChange}
                        style={styles.input}
                        required
                    />

                    <input 
                        type="email" 
                        name="email"
                        placeholder="Email"
                        value={formData.email}
                        onChange={handleChange}
                        style={styles.input}
                        required
                    />
                    
                    <input 
                        type="password" 
                        name="password"
                        placeholder="Password (min. 6 karakter)"
                        value={formData.password}
                        onChange={handleChange}
                        style={styles.input}
                        required
                    />

                    <input 
                        type="password" 
                        name="confirmPassword"
                        placeholder="Konfirmasi Password"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        style={styles.input}
                        required
                    />
                    
                    <button type="submit" disabled={loading} style={styles.button}>
                        {loading ? 'Mendaftar...' : 'Daftar'}
                    </button>
                </form>

                <p style={styles.loginLink}>
                    Sudah punya akun? <Link to="/" style={styles.link}>Login di sini</Link>
                </p>
            </div>
        </main>
    );
}

const styles = {
    main: {
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#f5f0e8',
        padding: '40px 20px'
    },
    registerContainer: {
        textAlign: 'center',
        width: '100%',
        maxWidth: '480px',
        backgroundColor: 'white',
        padding: '40px',
        borderRadius: '12px',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
    },
    title: {
        fontSize: '1.8em',
        color: '#8B4513',
        marginBottom: '8px',
        fontWeight: '600'
    },
    subtitle: {
        fontSize: '0.95em',
        color: '#666',
        marginBottom: '30px'
    },
    error: {
        color: '#dc3545',
        backgroundColor: '#f8d7da',
        border: '1px solid #f5c6cb',
        padding: '12px',
        borderRadius: '8px',
        marginBottom: '20px',
        fontSize: '14px'
    },
    form: {
        display: 'flex',
        flexDirection: 'column',
        gap: '18px'
    },
    input: {
        padding: '15px 18px',
        fontSize: '15px',
        border: '2px solid #ddd',
        borderRadius: '10px',
        outline: 'none',
        backgroundColor: 'white',
        color: '#333',
        fontFamily: 'inherit',
        transition: 'border-color 0.3s'
    },
    button: {
        padding: '15px',
        fontSize: '16px',
        fontWeight: '600',
        color: 'white',
        backgroundColor: '#8B4513',
        border: 'none',
        borderRadius: '10px',
        cursor: 'pointer',
        marginTop: '10px',
        transition: 'background-color 0.3s'
    },
    loginLink: {
        marginTop: '25px',
        fontSize: '14px',
        color: '#666'
    },
    link: {
        color: '#8B4513',
        textDecoration: 'none',
        fontWeight: '600'
    }
};

export default Register;