export default function CheckoutLoading() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8 sm:py-12 px-4 sm:px-6 lg:px-8 contain-layout">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <div className="h-8 w-32 bg-gray-200 dark:bg-gray-700 rounded animate-pulse mb-4 contain-paint"></div>
          <div className="h-10 w-48 bg-gray-200 dark:bg-gray-700 rounded animate-pulse contain-paint"></div>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 h-96 animate-pulse contain-paint" aria-label="Loading cart summary"></div>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 h-96 animate-pulse contain-paint" aria-label="Loading payment form"></div>
        </div>
      </div>
    </div>
  );
}

