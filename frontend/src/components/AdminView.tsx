import { useState, useEffect } from 'react';
import { adminApi } from '../services/api';
import { Statistics, DiscountCode } from '../types';

export default function AdminView() {
  const [statistics, setStatistics] = useState<Statistics | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [discountResult, setDiscountResult] = useState<{
    success: boolean;
    code?: string;
    message: string;
  } | null>(null);
  const [selectedCode, setSelectedCode] = useState<DiscountCode | null>(null);

  useEffect(() => {
    loadStatistics();
  }, []);

  const loadStatistics = async () => {
    try {
      setLoading(true);
      setError(null);
      const stats = await adminApi.getStatistics();
      setStatistics(stats);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to load statistics');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateDiscount = async () => {
    try {
      setLoading(true);
      setError(null);
      setSuccess(null);
      const result = await adminApi.generateDiscountCode();
      setDiscountResult(result);
      if (result.success) {
        setSuccess(result.message);
        loadStatistics(); // Refresh statistics
      } else {
        setError(result.message);
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to generate discount code');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-16 animate-fade-in">

      {/* Management Actions */}
      <div className="card-luxury">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8">
          <div>
            <h3 className="text-sm font-semibold tracking-[0.2em] text-luxury-black uppercase mb-2">Discount Management</h3>
            <p className="text-sm text-gray-800 font-semibold tracking-wide">Generate unique codes for your customers.</p>
            {statistics && (
              <div className="mt-4 flex gap-8 text-sm text-gray-800 border-t border-gray-100 pt-4">
                <div>
                  <span className="uppercase tracking-widest text-xs block mb-1">Total Orders</span>
                  <span className="font-semibold text-luxury-black">
                    {statistics.orderCounter || 0}
                    <span className="text-gray-500 font-normal text-xs ml-2 normal-case">
                      (Every {statistics.nthOrder} orders)
                    </span>
                  </span>
                </div>
                <div>
                  <span className="uppercase tracking-widest text-xs block mb-1">Available to Generate</span>
                  <span className={`font-semibold ${statistics.availableCouponsToGenerate! > 0 ? 'text-luxury-gold' : ''}`}>
                    {statistics.availableCouponsToGenerate || 0}
                  </span>
                </div>
              </div>
            )}
          </div>
          <button
            onClick={handleGenerateDiscount}
            disabled={loading || (statistics?.availableCouponsToGenerate === 0)}
            className="btn-luxury shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Processing...' : 'Generate New Code'}
          </button>
        </div>

        {discountResult && (
          <div className={`p-6 border-l-2 ${discountResult.success ? 'border-luxury-gold bg-luxury-gold/5' : 'border-red-500 bg-red-50'}`}>
            <p className={`text-sm uppercase tracking-widest ${discountResult.success ? 'text-luxury-black' : 'text-red-600'}`}>
              {discountResult.message}
            </p>
            {discountResult.code && (
              <div className="mt-4 flex items-center gap-4">
                <div className="px-6 py-3 bg-white border border-gray-200 text-luxury-black text-xl tracking-widest font-semibold uppercase select-all">
                  {discountResult.code}
                </div>
                <span className="text-sm text-gray-800 uppercase tracking-widest">Single Use Only</span>
              </div>
            )}
          </div>
        )}

        {/* Global Messages */}
        {(success && !discountResult) && (
          <p className="mt-4 text-sm text-luxury-gold tracking-widest uppercase">{success}</p>
        )}
        {(error && !discountResult) && (
          <p className="mt-4 text-sm text-red-500 tracking-widest uppercase">{error}</p>
        )}
      </div>

      {/* Statistics Dashboard */}
      <div>
        <div className="flex items-center justify-between mb-8 pb-4 border-b border-gray-100">
          <h3 className="text-xl font-semibold tracking-[0.1em] text-luxury-black uppercase">Store Analytics</h3>
          <button
            onClick={loadStatistics}
            disabled={loading}
            className="text-sm text-gray-800 hover:text-luxury-gold uppercase tracking-widest transition-colors flex items-center gap-2"
          >
            <span>Refresh Data</span>
            <span className={`transform transition-transform duration-700 ${loading ? 'rotate-180' : ''}`}>↻</span>
          </button>
        </div>

        {loading && !statistics ? (
          <div className="text-center py-20">
            <p className="text-sm text-luxury-gold uppercase tracking-[0.3em] city-lights-animation">Analyzing Sales Data...</p>
          </div>
        ) : statistics ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
              {[
                { label: 'Total Items Sold', value: statistics.totalItemsPurchased, prefix: '' },
                { label: 'Total Revenue', value: statistics.totalPurchaseAmount.toFixed(2), prefix: '$' },
                { label: 'Discounts Given', value: statistics.totalDiscountAmount.toFixed(2), prefix: '$' },
                { label: 'Active Codes', value: statistics.discountCodes.filter(c => c.usedBy.length === 0).length, prefix: '#' },
              ].map((stat, idx) => (
                <div key={idx} className="bg-white p-6 border border-gray-100 hover:border-luxury-gold/50 transition-colors duration-500 group">
                  <p className="text-sm text-gray-800 uppercase tracking-[0.2em] mb-4 group-hover:text-luxury-black transition-colors">{stat.label}</p>
                  <p className="text-3xl font-semibold text-luxury-black">
                    <span className="text-lg text-gray-800 mr-1 align-top">{stat.prefix}</span>
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              {/* Discount Codes Table */}
              <div>
                <h4 className="text-sm font-semibold tracking-[0.2em] text-luxury-black uppercase mb-6">Discount Codes</h4>
                <div className="bg-white border border-gray-100 overflow-hidden">
                  {statistics.discountCodes.length === 0 ? (
                    <div className="p-12 text-center text-gray-800 text-sm uppercase tracking-widest">No codes generated</div>
                  ) : (
                    <table className="w-full text-left">
                      <thead>
                        <tr className="border-b border-gray-100 text-sm text-gray-800 uppercase tracking-widest">
                          <th className="px-6 py-4 font-semibold">Code</th>
                          <th className="px-6 py-4 font-semibold text-right">Value</th>
                          <th className="px-6 py-4 font-semibold text-right">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                        {statistics.discountCodes.map((code) => (
                          <tr key={code.code} className="hover:bg-gray-50/50 transition-colors text-sm font-semibold text-gray-600">
                            <td className="px-6 py-4 font-medium text-luxury-black">{code.code}</td>
                            <td className="px-6 py-4 text-right">{code.percentage}%</td>
                            <td className="px-6 py-4 text-right">
                              {code.usedBy.length > 0 ? (
                                <button
                                  onClick={() => setSelectedCode(code)}
                                  className="text-gray-800 text-xs hover:text-luxury-black underline decoration-gray-300 hover:decoration-luxury-black transition-all"
                                >
                                  Redeemed by {code.usedBy.length} users (View)
                                </button>
                              ) : (
                                <span className="text-luxury-gold">Active</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>

              {/* Recent Purchases Table */}
              <div>
                <h4 className="text-sm font-semibold tracking-[0.2em] text-luxury-black uppercase mb-6">Recent Sales</h4>
                <div className="space-y-4">
                  {statistics.userPurchases.length === 0 ? (
                    <div className="p-12 text-center border border-gray-100 bg-white text-gray-800 text-sm uppercase tracking-widest">No sales recorded</div>
                  ) : (
                    statistics.userPurchases.map((purchase) => (
                      <div key={purchase.userId} className="bg-white border border-gray-100 p-6 hover:shadow-sm transition-shadow">
                        <div className="flex justify-between items-center mb-4 pb-4 border-b border-gray-50">
                          <span className="text-sm uppercase tracking-widest text-luxury-black">{purchase.userId}</span>
                          <span className="text-sm font-semibold text-luxury-black">${purchase.totalPurchaseAmount.toFixed(2)}</span>
                        </div>
                        <div className="space-y-3">
                          {purchase.orders.slice(0, 3).map((order) => (
                            <div key={order.id} className="flex justify-between text-sm text-gray-800 uppercase tracking-wide">
                              <span className="font-mono text-xs text-gray-600">#{order.id}</span>
                              <div className="text-right">
                                <span className="block">${order.total.toFixed(2)}</span>
                                {order.discountCode && (
                                  <span className="text-[10px] text-luxury-gold uppercase tracking-wider block">Code: {order.discountCode}</span>
                                )}
                              </div>
                            </div>
                          ))}
                          {purchase.orders.length > 3 && (
                            <p className="text-sm text-gray-800 pt-2 text-center uppercase tracking-widest">
                              + {purchase.orders.length - 3} more orders
                            </p>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Redemption Details Modal */}
              {selectedCode && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in" onClick={() => setSelectedCode(null)}>
                  <div className="bg-white p-8 max-w-md w-full shadow-2xl m-4 border border-gray-100" onClick={e => e.stopPropagation()}>
                    <div className="flex justify-between items-center mb-6 border-b border-gray-100 pb-4">
                      <div>
                        <h3 className="text-lg font-semibold text-luxury-black uppercase tracking-widest">Code Details</h3>
                        <p className="text-sm text-luxury-gold font-mono mt-1">{selectedCode.code}</p>
                      </div>
                      <button
                        onClick={() => setSelectedCode(null)}
                        className="text-gray-400 hover:text-luxury-black transition-colors"
                      >
                        ✕
                      </button>
                    </div>

                    <div className="space-y-4">
                      <h4 className="text-xs uppercase tracking-[0.2em] text-gray-500 font-semibold">Redeemed By</h4>
                      <div className="max-h-60 overflow-y-auto space-y-2 pr-2">
                        {selectedCode.usedBy.map((user, idx) => (
                          <div key={idx} className="flex items-center gap-3 p-3 bg-gray-50 border border-gray-100">
                            <div className="w-6 h-6 bg-white border border-gray-200 flex items-center justify-center text-[10px] text-gray-400 font-mono">
                              {idx + 1}
                            </div>
                            <span className="text-sm font-medium text-luxury-black">{user}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="mt-8 pt-6 border-t border-gray-100 text-right">
                      <button
                        onClick={() => setSelectedCode(null)}
                        className="text-xs uppercase tracking-[0.2em] text-gray-500 hover:text-luxury-black transition-colors"
                      >
                        Close
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}

