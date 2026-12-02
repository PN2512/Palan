import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './Login';
import Signup from './Signup';
import Dashboard from './dashboard';
import AddPet from './AddPet';
import MyPets from './MyPets';
import Feeding from './Feeding';
import HusbandryTasks from './HusbandryTasks';
import UserProfile from './userProfile';

// Route protection wrapper
const SignedInRoute = ({ children }) => {
    const token = localStorage.getItem('authToken');
    return token ? children : <Navigate to="/login" />;
};

const PublicHomeRoute = () => {
    const token = localStorage.getItem('authToken');
    return token ? <Navigate to="/dashboard" /> : <Login />;
};

function App() {
  return (
    <Routes>
      <Route path="/" element={<PublicHomeRoute />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/dashboard" element={<SignedInRoute><Dashboard /></SignedInRoute>} />
      <Route path="/add-pet" element={<SignedInRoute><AddPet /></SignedInRoute>} />
      <Route path="/my-pets" element={<SignedInRoute><MyPets /></SignedInRoute>} />
      <Route path="/feeding-schedule" element={<SignedInRoute><Feeding /></SignedInRoute>} />
      <Route path="/husbandry-tasks" element={<SignedInRoute><HusbandryTasks /></SignedInRoute>} />
      <Route path="/profile" element={<SignedInRoute><UserProfile /></SignedInRoute>} />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

export default App;
