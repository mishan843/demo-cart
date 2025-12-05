import Link from 'next/link';

export const metadata = {
  title: 'Payment Checkout System - Secure & Fast',
  description: 'Eco-friendly payment checkout system with top-tier security and performance',
};

const FeatureCard = ({ icon, title, description }: { icon: string; title: string; description: string }) => (
  <div className="p-6 bg-white dark:bg-gray-800 rounded-lg shadow-md contain-paint">
    <h3 className="text-lg font-semibold mb-2">{icon} {title}</h3>
    <p className="text-gray-600 dark:text-gray-400 text-sm">
      {description}
    </p>
  </div>
);

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-8">
      <div className="max-w-2xl text-center space-y-6">
        <h1 className="text-5xl font-bold text-gray-900 dark:text-white">
          Payment Checkout System
        </h1>
        
        <p className="text-xl text-gray-600 dark:text-gray-300">
          Eco-friendly payment checkout system.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8">
          <Link
            href="/checkout"
            className="px-8 py-4 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 focus:ring-4 focus:ring-primary-300 transition-base"
            prefetch={true}
          >
            Go to Checkout
          </Link>
        </div>

        <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-6 text-left">
          <FeatureCard 
            icon="🔒"
            title="Secure"
            description="Client & server validation with Zod. Luhn algorithm for card verification."
          />
          
          <FeatureCard 
            icon="♿"
            title="Accessible"
            description="ARIA labels, keyboard navigation, and proper focus management."
          />
          
          <FeatureCard 
            icon="⚡"
            title="Fast"
            description="Optimized with memoization, lazy loading, and efficient rendering."
          />
        </div>
      </div>
    </div>
  );
}

