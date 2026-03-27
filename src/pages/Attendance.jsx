import React, { useState, useEffect } from 'react';
import { attendanceAPI, authAPI } from '../services/api';
import Layout from '../components/Layout';
import toast from 'react-hot-toast';

const Attendance = () => {
  const [attendance, setAttendance] = useState([]);
  const [operators, setOperators] = useState([]);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedOperator, setSelectedOperator] = useState('');
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    const fetchOperators = async () => {
      try {
        const response = await authAPI.getOperators();
        setOperators(response.data);
      } catch (error) {
        console.error('Failed to fetch operators:', error);
      }
    };
    fetchOperators();
  }, []);

  useEffect(() => {
    const fetchAttendance = async () => {
      setLoading(true);
      try {
        const response = await attendanceAPI.getMonthly(
          selectedYear,
          selectedMonth,
          selectedOperator || undefined
        );
        setSummary(response.data);
        setAttendance(response.data.records);
      } catch (error) {
        toast.error('Failed to fetch attendance');
      } finally {
        setLoading(false);
      }
    };
    fetchAttendance();
  }, [selectedMonth, selectedYear, selectedOperator]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'present': return 'bg-green-100 text-green-700';
      case 'half-day': return 'bg-yellow-100 text-yellow-700';
      case 'absent': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  return (
    <Layout>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-gray-800">Attendance Report</h1>

        {/* Filters */}
        <div className="card">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Month
              </label>
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
                className="input-field"
              >
                {months.map((month, index) => (
                  <option key={month} value={index + 1}>{month}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Year
              </label>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                className="input-field"
              >
                {[2024, 2025, 2026].map(year => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Operator
              </label>
              <select
                value={selectedOperator}
                onChange={(e) => setSelectedOperator(e.target.value)}
                className="input-field"
              >
                <option value="">All Operators</option>
                {operators.map(op => (
                  <option key={op._id} value={op._id}>{op.name}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Summary */}
        {summary && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="card text-center">
              <p className="text-gray-600 text-sm">Working Days</p>
              <p className="text-2xl font-bold text-gray-800">{summary.totalDays}</p>
            </div>
            <div className="card text-center bg-green-50">
              <p className="text-green-600 text-sm">Present</p>
              <p className="text-2xl font-bold text-green-700">{summary.presentDays}</p>
            </div>
            <div className="card text-center bg-yellow-50">
              <p className="text-yellow-600 text-sm">Half Days</p>
              <p className="text-2xl font-bold text-yellow-700">{summary.halfDays}</p>
            </div>
            <div className="card text-center bg-red-50">
              <p className="text-red-600 text-sm">Absent</p>
              <p className="text-2xl font-bold text-red-700">{summary.absentDays}</p>
            </div>
          </div>
        )}

        {/* Attendance Table */}
        <div className="card">
          {loading ? (
            <div className="flex items-center justify-center h-32">
              <div className="animate-spin rounded-full h-8 w-8 border-4 border-primary-500 border-t-transparent" />
            </div>
          ) : attendance.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Date</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Operator</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Login</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Logout</th>
                    <th className="text-right py-3 px-4 text-sm font-medium text-gray-600">Hours</th>
                    <th className="text-center py-3 px-4 text-sm font-medium text-gray-600">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {attendance.map(record => (
                    <tr key={record._id} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4 text-sm">
                        {new Date(record.date).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric'
                        })}
                      </td>
                      <td className="py-3 px-4 text-sm">{record.user?.name}</td>
                      <td className="py-3 px-4 text-sm">
                        {record.loginTime
                          ? new Date(record.loginTime).toLocaleTimeString('en-IN', {
                              hour: '2-digit',
                              minute: '2-digit'
                            })
                          : '-'}
                      </td>
                      <td className="py-3 px-4 text-sm">
                        {record.logoutTime
                          ? new Date(record.logoutTime).toLocaleTimeString('en-IN', {
                              hour: '2-digit',
                              minute: '2-digit'
                            })
                          : '-'}
                      </td>
                      <td className="py-3 px-4 text-sm text-right">
                        {record.totalHours?.toFixed(2) || '0.00'}h
                      </td>
                      <td className="py-3 px-4 text-sm text-center">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${getStatusColor(record.status)}`}>
                          {record.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">No attendance records found</p>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default Attendance;
