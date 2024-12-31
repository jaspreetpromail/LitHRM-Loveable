interface ErrorBoundaryProps {
  error: any;
  resetErrorBoundary: any;
}

export function fallbackRender({ error, resetErrorBoundary }: ErrorBoundaryProps) {
  return <ErrorBoundary error={error} resetErrorBoundary={resetErrorBoundary} />;
}

const ErrorBoundary: React.FC<ErrorBoundaryProps> = ({ error, resetErrorBoundary }) => {
  return (
    <div className="bg-gray-900 min-h-screen flex items-center justify-center">
      <div className="bg-gray-800 rounded-lg shadow-lg max-w-2xl w-full overflow-hidden">
        <div className="bg-gray-700 p-3 flex items-center">
          <div className="flex space-x-2">
            <span className="w-3 h-3 bg-red-500 rounded-full"></span>
            <span className="w-3 h-3 bg-yellow-500 rounded-full"></span>
            <span className="w-3 h-3 bg-green-500 rounded-full"></span>
          </div>
          <span className="ml-auto text-gray-400 text-xs">Error Log</span>
        </div>
        <div className="p-6">
          <h1 className="text-lg font-semibold text-red-400 mb-2">[Error]: Something went wrong</h1>
          <pre className="bg-gray-700 text-gray-300 p-4 rounded text-sm overflow-auto">{error.message}</pre>
          <div className="mt-6 flex justify-center">
            <button
              className="bg-blue-500 text-white font-mono py-2 px-4 rounded hover:bg-blue-600"
              onClick={resetErrorBoundary}
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};