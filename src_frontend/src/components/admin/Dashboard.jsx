import React, { useState, useEffect } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  BarChart, Bar, PieChart, Pie, Cell, ResponsiveContainer, Area, AreaChart
} from 'recharts';
import { format, startOfWeek, endOfWeek, eachDayOfInterval, subDays, isToday } from 'date-fns';
import '../../styles/admin/Dashboard.css';

function Dashboard({ userList, parkingSlots, reservations, parkingLots }) {
  const [timeFilter, setTimeFilter] = useState('week');
  const [selectedLot, setSelectedLot] = useState('all');

  // Helper functions để thay thế simple-statistics
  const calculateMean = (numbers) => {
    return numbers.reduce((sum, num) => sum + num, 0) / numbers.length;
  };

  const calculateSum = (numbers) => {
    return numbers.reduce((sum, num) => sum + num, 0);
  };

  const calculateMedian = (numbers) => {
    const sorted = [...numbers].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  };

  // Giả lập dữ liệu doanh thu
  const generateRevenueData = () => {
    const today = new Date();
    const weekStart = startOfWeek(today);
    const weekEnd = endOfWeek(today);
    const daysInWeek = eachDayOfInterval({ start: weekStart, end: weekEnd });

    // Dữ liệu doanh thu theo ngày
    const dailyRevenue = daysInWeek.map(day => ({
      date: format(day, 'yyyy-MM-dd'),
      day: format(day, 'EEE'),
      fullDate: format(day, 'MMM dd'),
      revenue: Math.floor(Math.random() * 2000) + 500,
      reservations: Math.floor(Math.random() * 50) + 10,
      occupancyRate: Math.floor(Math.random() * 40) + 60
    }));

    // Doanh thu theo bãi đỗ xe
    const lotRevenue = [
      { name: 'Lot A - Downtown', revenue: 15420, reservations: 245, avgPrice: 62.94, color: '#3b82f6' },
      { name: 'Lot B - Mall', revenue: 12680, reservations: 198, avgPrice: 64.04, color: '#10b981' },
      { name: 'Lot C - Airport', revenue: 18750, reservations: 156, avgPrice: 120.19, color: '#f59e0b' },
      { name: 'Lot D - Hospital', revenue: 8940, reservations: 134, avgPrice: 66.72, color: '#ef4444' },
      { name: 'Lot E - University', revenue: 6850, reservations: 189, avgPrice: 36.24, color: '#8b5cf6' }
    ];

    // Doanh thu theo giờ
    const hourlyRevenue = Array.from({ length: 24 }, (_, hour) => ({
      hour: hour.toString().padStart(2, '0') + ':00',
      revenue: hour >= 7 && hour <= 19 
        ? Math.floor(Math.random() * 800) + 200 
        : Math.floor(Math.random() * 200) + 50,
      reservations: hour >= 7 && hour <= 19 
        ? Math.floor(Math.random() * 15) + 5 
        : Math.floor(Math.random() * 5) + 1
    }));

    return { dailyRevenue, lotRevenue, hourlyRevenue };
  };

  const { dailyRevenue, lotRevenue, hourlyRevenue } = generateRevenueData();

  // Tính toán thống kê tổng quan - sử dụng helper functions
  const getRevenueStats = () => {
    const totalRevenue = calculateSum(lotRevenue.map(lot => lot.revenue));
    const totalReservations = calculateSum(lotRevenue.map(lot => lot.reservations));
    const avgRevenuePerReservation = totalRevenue / totalReservations;
    
    const weeklyRevenues = dailyRevenue.map(d => d.revenue);
    const avgDailyRevenue = calculateMean(weeklyRevenues);
    const revenueGrowth = '+12.5%';
    
    const todayRevenue = dailyRevenue.find(d => d.day === format(new Date(), 'EEE'))?.revenue || 0;
    const peakHour = hourlyRevenue.reduce((max, hour) => 
      hour.revenue > max.revenue ? hour : max, hourlyRevenue[0]);

    return {
      totalRevenue,
      totalReservations,
      avgRevenuePerReservation,
      avgDailyRevenue,
      revenueGrowth,
      todayRevenue,
      peakHour: peakHour.hour,
      peakHourRevenue: peakHour.revenue
    };
  };

  const stats = getRevenueStats();

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(value);
  };

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  return (
    <div className="dashboard">

      {/* Revenue Overview Cards */}
      <div className="overview-cards">
        <div className="overview-card revenue">
          <div className="card-icon revenue">💰</div>
          <div className="card-title">Total Revenue</div>
          <div className="card-value">{formatCurrency(stats.totalRevenue)}</div>
          <div className="card-trend up">
            <span>↗</span> {stats.revenueGrowth} vs last week
          </div>
        </div>

        <div className="overview-card">
          <div className="card-icon">📅</div>
          <div className="card-title">Today's Revenue</div>
          <div className="card-value">{formatCurrency(stats.todayRevenue)}</div>
          <div className="card-trend up">
            <span>↗</span> +8.2% vs yesterday
          </div>
        </div>

        <div className="overview-card">
          <div className="card-icon">📊</div>
          <div className="card-title">Avg Revenue/Booking</div>
          <div className="card-value">{formatCurrency(stats.avgRevenuePerReservation)}</div>
          <div className="card-trend up">
            <span>↗</span> +5.1% this week
          </div>
        </div>

        <div className="overview-card">
          <div className="card-icon">⏰</div>
          <div className="card-title">Peak Hour</div>
          <div className="card-value">{stats.peakHour}</div>
          <div className="card-trend">
            <span>💰</span> {formatCurrency(stats.peakHourRevenue)}
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="dashboard-charts">
        {/* Daily Revenue Trend */}
        <div className="chart-card large">
          <div className="chart-header">
            <h3 className="chart-title">Daily Revenue Trend</h3>
            <div className="chart-controls">
              <select 
                className="chart-filter" 
                value={timeFilter} 
                onChange={(e) => setTimeFilter(e.target.value)}
              >
                <option value="week">This Week</option>
                <option value="month">This Month</option>
                <option value="quarter">This Quarter</option>
              </select>
            </div>
          </div>
          
          <ResponsiveContainer width="100%" height={350}>
            <AreaChart data={dailyRevenue}>
              <defs>
                <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.1}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis 
                dataKey="day" 
                stroke="#64748b"
                fontSize={12}
              />
              <YAxis 
                stroke="#64748b"
                fontSize={12}
                tickFormatter={(value) => `$${value}`}
              />
              <Tooltip 
                formatter={(value) => [formatCurrency(value), 'Revenue']}
                labelFormatter={(label) => `Day: ${label}`}
                contentStyle={{
                  background: 'white',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px'
                }}
              />
              <Area 
                type="monotone" 
                dataKey="revenue" 
                stroke="#3b82f6" 
                strokeWidth={3}
                fill="url(#revenueGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Revenue by Parking Lot */}
        <div className="chart-card">
          <div className="chart-header">
            <h3 className="chart-title">Revenue by Parking Lot</h3>
          </div>
          
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={lotRevenue} layout="horizontal">
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis 
                type="number"
                stroke="#64748b"
                fontSize={12}
                tickFormatter={(value) => `$${value/1000}k`}
              />
              <YAxis 
                type="category"
                dataKey="name"
                stroke="#64748b"
                fontSize={10}
                width={100}
              />
              <Tooltip 
                formatter={(value) => [formatCurrency(value), 'Revenue']}
                contentStyle={{
                  background: 'white',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px'
                }}
              />
              <Bar 
                dataKey="revenue" 
                fill="#10b981"
                radius={[0, 4, 4, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bottom Charts */}
      <div className="dashboard-charts">
        {/* Hourly Revenue Pattern */}
        <div className="chart-card">
          <div className="chart-header">
            <h3 className="chart-title">Hourly Revenue Pattern</h3>
          </div>
          
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={hourlyRevenue}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis 
                dataKey="hour" 
                stroke="#64748b"
                fontSize={10}
                interval={2}
              />
              <YAxis 
                stroke="#64748b"
                fontSize={12}
                tickFormatter={(value) => `$${value}`}
              />
              <Tooltip 
                formatter={(value) => [formatCurrency(value), 'Revenue']}
                contentStyle={{
                  background: 'white',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px'
                }}
              />
              <Line 
                type="monotone" 
                dataKey="revenue" 
                stroke="#f59e0b" 
                strokeWidth={2}
                dot={{ fill: '#f59e0b', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Revenue Distribution Pie Chart */}
        <div className="chart-card">
          <div className="chart-header">
            <h3 className="chart-title">Revenue Distribution</h3>
          </div>
          
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={lotRevenue}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${percent.toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="revenue"
              >
                {lotRevenue.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip 
                formatter={(value) => [formatCurrency(value), 'Revenue']}
                contentStyle={{
                  background: 'white',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px'
                }}
              />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Revenue Table */}
      <div className="revenue-table-card">
        <div className="table-header">
          <h3>Detailed Revenue Breakdown</h3>
          <div className="table-controls">
            <select 
              className="chart-filter"
              value={selectedLot}
              onChange={(e) => setSelectedLot(e.target.value)}
            >
              <option value="all">All Parking Lots</option>
              {lotRevenue.map((lot, index) => (
                <option key={index} value={lot.name}>{lot.name}</option>
              ))}
            </select>
          </div>
        </div>
        
        <div className="revenue-table">
          <table>
            <thead>
              <tr>
                <th>Parking Lot</th>
                <th>Total Revenue</th>
                <th>Reservations</th>
                <th>Avg Price</th>
                <th>Performance</th>
              </tr>
            </thead>
            <tbody>
              {lotRevenue.map((lot, index) => (
                <tr key={index}>
                  <td>
                    <div className="lot-info">
                      <div 
                        className="lot-color" 
                        style={{ backgroundColor: lot.color }}
                      ></div>
                      {lot.name}
                    </div>
                  </td>
                  <td className="revenue-cell">{formatCurrency(lot.revenue)}</td>
                  <td>{lot.reservations}</td>
                  <td>{formatCurrency(lot.avgPrice)}</td>
                  <td>
                    <div className="performance-bar">
                      <div 
                        className="performance-fill"
                        style={{ 
                          width: `${(lot.revenue / Math.max(...lotRevenue.map(l => l.revenue))) * 100}%`,
                          backgroundColor: lot.color
                        }}
                      ></div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;