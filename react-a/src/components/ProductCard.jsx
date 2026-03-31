import { useNavigate } from 'react-router-dom';

function ProductCard({ id, gambar, nama, harga, deskripsi, isAdmin, onDelete }) {
    const navigate = useNavigate();

    const handleEdit = () => {
        navigate(`/edit-product/${id}`);
    };

    const handleDelete = () => {
        if (window.confirm(`Yakin ingin menghapus produk "${nama}"?`)) {
            onDelete(id);
        }
    };

    return (
        <div style={styles.card}>
            <img src={gambar} alt={nama} style={styles.image} />
            <h3 style={styles.nama}>{nama}</h3>
            <p style={styles.harga}>Rp {harga.toLocaleString('id-ID')}</p>
            <p style={styles.deskripsi}>{deskripsi}</p>

            {isAdmin && (
                <div style={styles.buttonGroup}>
                    <button onClick={handleEdit} style={styles.editBtn}>
                        Edit
                    </button>
                    <button onClick={handleDelete} style={styles.deleteBtn}>
                        Hapus
                    </button>
                </div>
            )}
        </div>
    );
}

const styles = {
    card: {
        backgroundColor: 'white',
        borderRadius: '12px',
        padding: '30px',
        boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)',
        textAlign: 'center',
        transition: 'transform 0.3s',
        cursor: 'pointer',
        display: 'flex',
        flexDirection: 'column'
    },
    image: {
        width: '100%',
        aspectRatio: '1 / 1',
        objectFit: 'cover',
        borderRadius: '8px',
        marginBottom: '15px'
    },
    nama: {
        fontSize: '1.3em',
        color: '#8B4513',
        marginBottom: '10px',
        fontWeight: 'bold'
    },
    harga: {
        fontSize: '1.2em',
        color: '#333',
        fontWeight: 'bold',
        marginBottom: '10px'
    },
    deskripsi: {
        fontSize: '0.95em',
        color: '#666',
        lineHeight: '1.5',
        marginBottom: '15px',
        flex: 1
    },
    buttonGroup: {
        display: 'flex',
        gap: '10px',
        marginTop: 'auto'
    },
    editBtn: {
        flex: 1,
        padding: '10px',
        backgroundColor: '#8B4513',
        color: 'white',
        border: 'none',
        borderRadius: '8px',
        fontSize: '14px',
        fontWeight: '600',
        cursor: 'pointer',
        transition: 'background-color 0.3s'
    },
    deleteBtn: {
        flex: 1,
        padding: '10px',
        backgroundColor: '#dc3545',
        color: 'white',
        border: 'none',
        borderRadius: '8px',
        fontSize: '14px',
        fontWeight: '600',
        cursor: 'pointer',
        transition: 'background-color 0.3s'
    }
};

export default ProductCard;