import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

function PerformanceChart() {
  const [cseeData, setCseeData] = useState([]);
  const [ftnaData, setFtnaData] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      // Tunavuta data zote za takwimu za shule
      const { data: centres } = await supabase.from('exam_centres').select('*');

      if (centres && centres.length > 0) {
        // Tunachuja kwa kutumia includes() ili kuepuka matatizo ya herufi kubwa/ndogo
        const cseeCentres = centres.filter(c => c.exam_type && c.exam_type.toUpperCase().includes('CSEE'));
        const ftnaCentres = centres.filter(c => c.exam_type && c.exam_type.toUpperCase().includes('FTNA'));

        const buildChartData = (dataArray) => {
          const map = {};
          dataArray.forEach(c => {
            const passed = (c.div_1 || 0) + (c.div_2 || 0) + (c.div_3 || 0) + (c.div_4 || 0);
            const total = passed + (c.div_0 || 0);
            const percentage = total > 0 ? Math.round((passed / total) * 100) : 0;
            map[c.year] = percentage;
          });

          // Panga kwa mwaka
          return Object.keys(map).sort().map(year => ({
            year: year,
            percentage: map[year]
          }));
        };

        setCseeData(buildChartData(cseeCentres));
        setFtnaData(buildChartData(ftnaCentres));
      }
    };
    fetchData();
  }, []);

  if (cseeData.length === 0 && ftnaData.length === 0) return null;

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div style={{ backgroundColor: '#fff', padding: '10px', border: '1px solid #ccc', borderRadius: '8px', boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }}>
          <p style={{ margin: 0, fontWeight: 'bold' }}>{`Mwaka: ${label}`}</p>
          <p style={{ margin: 0, color: payload[0].fill }}>
            {`Ufaulu: ${data.percentage}%`}
          </p>
        </div>
      );
    }
    return null;
  };

  // Tunapanua grafu kulingana na idadi ya miaka ili bars zisibanane
  const cseeWidth = Math.max(500, cseeData.length * 80);
  const ftnaWidth = Math.max(500, ftnaData.length * 80);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '40px', marginTop: '40px' }}>
      
      {/* Grafu ya CSEE */}
      {cseeData.length > 0 && (
        <div style={{ background: 'white', padding: '20px', borderRadius: '16px', boxShadow: '0 5px 15px rgba(0,0,0,0.05)' }}>
          <h3 style={{ color: '#002b5e', textAlign: 'center', marginBottom: '25px', fontWeight: 'bold', fontSize: '1.2rem' }}>
            📈 Maendeleo ya Ufaulu: CSEE (Form 4)
          </h3>
          <div style={{ width: '100%', height: 300, overflowX: 'auto', overflowY: 'hidden' }}>
            <div style={{ width: cseeWidth, minWidth: '100%', height: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={cseeData} margin={{ top: 30, right: 20, left: 0, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="year" tick={{ fill: '#333', fontSize: 12, fontWeight: 'bold' }} dy={10} />
                  <YAxis unit="%" domain={[0, 100]} tick={{ fill: '#333', fontSize: 12 }} width={50} />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(0,0,0,0.05)' }} />
                  <Bar dataKey="percentage" radius={[6, 6, 0, 0]} barSize={40}>
                    {cseeData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill="#002b5e" />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Grafu ya FTNA */}
      {ftnaData.length > 0 && (
        <div style={{ background: 'white', padding: '20px', borderRadius: '16px', boxShadow: '0 5px 15px rgba(0,0,0,0.05)' }}>
          <h3 style={{ color: '#b8860b', textAlign: 'center', marginBottom: '25px', fontWeight: 'bold', fontSize: '1.2rem' }}>
            📈 Maendeleo ya Ufaulu: FTNA (Form 2)
          </h3>
          <div style={{ width: '100%', height: 300, overflowX: 'auto', overflowY: 'hidden' }}>
            <div style={{ width: ftnaWidth, minWidth: '100%', height: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ftnaData} margin={{ top: 30, right: 20, left: 0, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="year" tick={{ fill: '#333', fontSize: 12, fontWeight: 'bold' }} dy={10} />
                  <YAxis unit="%" domain={[0, 100]} tick={{ fill: '#333', fontSize: 12 }} width={50} />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(0,0,0,0.05)' }} />
                  <Bar dataKey="percentage" radius={[6, 6, 0, 0]} barSize={40}>
                    {ftnaData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill="#ffd700" />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default PerformanceChart;
