//Frontend/src/components/CreditBalance.js  
const CreditBalance = ({ credits }) => {
  return (
    <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-5 rounded-2xl shadow">
      <p className="text-sm opacity-90">Available Credits</p>
      <h2 className="text-4xl font-bold mt-2">{credits}</h2>
      <p className="text-sm mt-3 opacity-75">Credits left for AI generations</p>
    </div>
  );
};

export default CreditBalance;