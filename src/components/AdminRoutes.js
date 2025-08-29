// In your router configuration (e.g., App.js or Routes.js)
import { Routes, Route } from 'react-router-dom';
import AdminLayout from './AdminLayout';
import AdminPage from './AdminPage';
import GamesManagement from './GamesManagement';
import UsersManagement from './UsersManagement';
import UpdateGame from './UpdateGame';

const AdminRoutes = () => {
    return (
        <Routes>
            <Route
                path="creation"
                element={
                    <AdminLayout title="Create Game">
                        <AdminPage />
                    </AdminLayout>
                }
            />
            <Route
                path="games"
                element={
                    <AdminLayout title="Game Management">
                        <GamesManagement />
                    </AdminLayout>
                }
            />
            <Route
                path="update-game/:id"
                element={
                    <AdminLayout title="Update Game">
                        <UpdateGame />
                    </AdminLayout>
                }
            />
             <Route
                path="userManage"
                element={
                    <AdminLayout title="user Management">
                        <UsersManagement />
                    </AdminLayout>
                }
            />
            {/* Add other routes similarly */}
        </Routes>
    );
};

export default AdminRoutes;