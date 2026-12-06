import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from '@/context/AuthContext'
import { DataProvider } from '@/store/DataContext'
import { ProviderProvider } from '@/store/ProviderContext'
import { AdminProvider } from '@/store/AdminContext'
import { AppRoutes } from '@/routes/AppRoutes'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <DataProvider>
          <ProviderProvider>
            <AdminProvider>
              <AppRoutes />
            </AdminProvider>
          </ProviderProvider>
        </DataProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
