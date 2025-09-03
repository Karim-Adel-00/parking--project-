// src/components/admin/EmployeesManagement.jsx
import React, { useState, useEffect } from 'react';
import { getEmployees, createEmployee } from '../Services/Api';
import '../styles/EmployeesManagement.css';

const EmployeesManagement = () => {
  const [employees, setEmployees] = useState([]);
  const [newEmployee, setNewEmployee] = useState({
    name: '',
    username: '',
    password: '',
    role: 'employee'
  });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      const { data } = await getEmployees();
      setEmployees(data);
    } catch (error) {
      setMessage('Failed to load employees data');
    } finally {
      setLoading(false);
    }
  };

  const handleAddEmployee = async (e) => {
    e.preventDefault();
    try {
      await createEmployee(newEmployee);
      setMessage('Employee added successfully');
      setNewEmployee({ name: '', username: '', password: '', role: 'employee' });
      fetchEmployees();
    } catch (error) {
      setMessage('Failed to add employee');
    }
  };

  if (loading) return <div>Loading employees data...</div>;

  return (
    <div className="employees-management">
      <h2>Employees Management</h2>
      
      {message && <div className="message">{message}</div>}

      <form onSubmit={handleAddEmployee} className="add-employee-form">
        <h3>Add New Employee</h3>
        <div className="form-row">
          <input
            type="text"
            placeholder="Name"
            value={newEmployee.name}
            onChange={(e) => setNewEmployee({ ...newEmployee, name: e.target.value })}
            required
          />
          <input
            type="text"
            placeholder="Username"
            value={newEmployee.username}
            onChange={(e) => setNewEmployee({ ...newEmployee, username: e.target.value })}
            required
          />
        </div>
        <div className="form-row">
          <input
            type="password"
            placeholder="Password"
            value={newEmployee.password}
            onChange={(e) => setNewEmployee({ ...newEmployee, password: e.target.value })}
            required
          />
          <select
            value={newEmployee.role}
            onChange={(e) => setNewEmployee({ ...newEmployee, role: e.target.value })}
          >
            <option value="employee">Employee</option>
            <option value="admin">Admin</option>
          </select>
        </div>
        <button type="submit">Add Employee</button>
      </form>

      <div className="employees-list">
        <h3>Employees List</h3>
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Username</th>
              <th>Role</th>
              <th>Join Date</th>
            </tr>
          </thead>
          <tbody>
            {employees.map((employee) => (
              <tr key={employee.id}>
                <td>{employee.name}</td>
                <td>{employee.username}</td>
                <td>{employee.role}</td>
                <td>{new Date(employee.createdAt).toLocaleDateString('en-US')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default EmployeesManagement;