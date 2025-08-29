import AdminLayout from './AdminLayout';
import GamesManagement from './GamesManagement';
const AdminPanel = () => {
  return (
    <AdminLayout title="Game Management">
      <GamesManagement />
    </AdminLayout>
  );
};

export default AdminPanel;