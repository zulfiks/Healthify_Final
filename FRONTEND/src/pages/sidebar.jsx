import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, Utensils, BookOpen, AlertCircle, X, Save, User, LogOut, ChevronRight, Lock} from 'lucide-react';
import './css/admin.css';

const API_BASE_URL = 'http://192.168.175.2:5000'; 

function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const currentPath = location.pathname;

  const [adminData, setAdminData] = useState({ nama: 'Admin', email: '' });
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({  nama: '', passwordLama: '', passwordBaru: '', konfirmasiPassword: '' });

  // [LOGIKA BARU]: Ambil Profil pakai Token (JWT)
  useEffect(() => {
    // Ambil token dari LocalStorage ATAU SessionStorage
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');
    
    if (token) {
      fetch(`${API_BASE_URL}/api/admin/profile`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}` // <--- Kirim Tiket di sini
        }
      })
      .then(res => {
          if (res.status === 401 || res.status === 422) {
            // Token basi atau palsu
            throw new Error("Sesi berakhir");
          }
          return res.json();
      })
      .then(data => { 
        if (data.nama) setAdminData(data); 
      })
      .catch(err => {
          console.error("Gagal load profil:", err);
          if (err.message === "Sesi berakhir") {
            alert("Sesi Anda telah berakhir. Silakan login kembali.");
            localStorage.clear();
            sessionStorage.clear();
            navigate('/logan');
          }
      });
    } else {
        // Tidak ada token, berarti belum login
        navigate('/logan');
    }
  }, [navigate]);

  const handleProfileClick = () => {
    setFormData({ 
        nama: adminData.nama, passwordLama: '', passwordBaru: '', konfirmasiPassword: '' 
    });
    setShowModal(true);
  };

  // [LOGIKA BARU]: Update pakai Token juga
  const handleSaveProfile = (e) => {
    e.preventDefault();

    if (formData.passwordBaru && formData.passwordBaru !== formData.konfirmasiPassword) {
        alert("Password baru dan konfirmasi tidak cocok!"); return;
    }
    if (formData.passwordBaru && !formData.passwordLama) {
        alert("Harap masukkan password lama untuk keamanan."); return;
    }

    const token = localStorage.getItem('token') || sessionStorage.getItem('token');

    fetch(`${API_BASE_URL}/api/admin/profile`, {
      method: 'PUT',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}` // <--- Pakai Token
      },
      body: JSON.stringify({ 
        nama: formData.nama, 
        password_lama: formData.passwordLama, 
        password_baru: formData.passwordBaru   
      })
    })
    .then(async res => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Gagal update profil");
        return data;
    })
    .then(() => {
      alert("Profil berhasil diperbarui!");
      setAdminData(prev => ({ ...prev, nama: formData.nama }));
      
      // Update nama tampilan di storage juga biar sinkron
      if(localStorage.getItem('adminName')) localStorage.setItem('adminName', formData.nama);
      if(sessionStorage.getItem('adminName')) sessionStorage.setItem('adminName', formData.nama);

      setShowModal(false);
    })
    .catch(err => {
        alert("Error: " + err.message);
    });
  };

  const handleLogout = () => {
    if(window.confirm("Apakah Anda yakin ingin keluar?")) {
      localStorage.clear(); 
      sessionStorage.clear();
      navigate('/logan');
    }
  };

  const isActive = (path) => currentPath === path ? 'active' : '';

  return (
    <>
      <aside className="sidebar">
        <div className="sidebar-header">
          <img src="/assets/healthify logo.png" alt="logo" width="32" />
          <span>Healthify<span style={{color:'#333'}}>Admin</span></span>
        </div>
        <nav className="sidebar-nav">
          <div onClick={() => navigate('/admin')} className={`nav-item ${isActive('/admin')}`}><LayoutDashboard size={20} /> <span>Dashboard</span></div>
          <div onClick={() => navigate('/akun')} className={`nav-item ${isActive('/akun')}`}><Users size={20} /> <span>Manajemen Akun</span></div>
          <div onClick={() => navigate('/konten')} className={`nav-item ${currentPath.startsWith('/konten') ? 'active' : ''}`}><BookOpen size={20} /> <span>Konten Edukasi</span></div>
          <div onClick={() => navigate('/kendala')} className={`nav-item ${isActive('/kendala')}`}><AlertCircle size={20} /> <span>Laporan Kendala</span></div>
          <div onClick={() => navigate('/kelola-makanan')} className={`nav-item ${isActive('/kelola-makanan')}`}><Utensils size={20} /> <span>Kelola Makanan</span></div>
        </nav>
        <div className="sidebar-footer">
          <div className="admin-profile" onClick={handleProfileClick} title="Klik untuk edit profil">
            <img src={`https://placehold.co/40x40/EFEFEF/0d9488?text=${adminData.nama ? adminData.nama.charAt(0).toUpperCase() : 'A'}`} alt="avatar" style={{ borderRadius: '10px' }} />
            <div className="admin-info" style={{flex: 1}}>
              <strong>{adminData.nama}</strong><span>Admin <ChevronRight size={12}/></span>
            </div>
          </div>
          <div onClick={handleLogout} className="nav-item" style={{color:'#ef4444', marginTop:'5px'}}><LogOut size={20} /> <span>Logout</span></div>
        </div>
      </aside>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2 style={{display:'flex', alignItems:'center', gap:'10px', margin:0}}><User size={24} className="text-teal-600"/> Edit Profil</h2>
              <button className="close-btn" onClick={() => setShowModal(false)}><X size={24}/></button>
            </div>
            <form onSubmit={handleSaveProfile} style={{marginTop:'20px'}}>
              <div className="form-group"><label>Nama Lengkap</label><input type="text" value={formData.nama} onChange={(e) => setFormData({...formData, nama: e.target.value})} required /></div>
              <hr style={{margin: '20px 0', border: '0', borderTop: '1px solid #eee'}} />
              <p style={{fontSize: '12px', color: '#666', marginBottom: '10px'}}><Lock size={12} style={{marginRight: '5px'}}/>Isi di bawah ini HANYA jika ingin mengganti password</p>
              <div className="form-group"><label>Password Lama</label><input type="password" placeholder="Password saat ini" value={formData.passwordLama} onChange={(e) => setFormData({...formData, passwordLama: e.target.value})}/></div>
              <div className="form-group"><label>Password Baru</label><input type="password" placeholder="Password baru" value={formData.passwordBaru} onChange={(e) => setFormData({...formData, passwordBaru: e.target.value})}/></div>
              <div className="form-group"><label>Konfirmasi Password</label><input type="password" placeholder="Ulangi password baru" value={formData.konfirmasiPassword} onChange={(e) => setFormData({...formData, konfirmasiPassword: e.target.value})}/></div>
              <div className="form-actions"><button type="button" className="cancel-btn" onClick={() => setShowModal(false)}>Batal</button><button type="submit" className="save-btn"><Save size={18}/> Simpan</button></div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
export default Sidebar;