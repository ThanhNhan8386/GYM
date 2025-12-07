import { Menu, LogOut, User } from 'lucide-react';
import './Navbar.css';

const Navbar = ({ user, onLogout, onToggleSidebar }) => {
  return (
    <div className="navbar">
      <button className="btn-icon" onClick={onToggleSidebar}>
        <Menu size={20} />
      </button>
      
      <div className="navbar-right">
        <div className="user-info">
          <User size={18} />
          <span>{user?.ten_nv || user?.username}</span>
          <span className="user-role">({user?.vai_tro})</span>
        </div>
        <button className="btn btn-danger btn-sm" onClick={onLogout}>
          <LogOut size={16} />
          Đăng xuất
        </button>
      </div>
    </div>
  );
};

export default Navbar;
