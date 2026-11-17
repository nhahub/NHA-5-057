import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-20">
      <h1 className="text-4xl font-bold mb-4">Welcome to the Admin Panel</h1>
      <p className="text-lg mb-8">Manage your experiences, memories, users, trips, categories, and reports.</p>
      <Link
        to="/admin"
        className="px-6 py-3 bg-blue-500 text-white rounded hover:bg-blue-600 transition duration-300"
      >
        Go to Admin Panel
      </Link>
    </div>
  );
}

export default Home