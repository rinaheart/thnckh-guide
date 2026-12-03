import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import firebaseConfig from '../../firebase-applet-config.json';
import { isQuotaExceededError } from '../utils/commentValidation';

const FIREBASE_PROJECT_ID = firebaseConfig.projectId;
const FIREBASE_DATABASE_ID = firebaseConfig.firestoreDatabaseId;

interface FirebaseErrorBoundaryProps {
  children: React.ReactNode;
}

interface FirebaseErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
  isQuotaError: boolean;
}

export class FirebaseErrorBoundary extends React.Component<
  FirebaseErrorBoundaryProps,
  FirebaseErrorBoundaryState
> {
  constructor(props: FirebaseErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: '',
      isQuotaError: false,
    };
  }

  static getDerivedStateFromError(error: Error): FirebaseErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'Đã xảy ra lỗi khi kết nối mục thảo luận.',
      isQuotaError: isQuotaExceededError(error),
    };
  }

  componentDidCatch(error: Error) {
    console.error('Discussion boundary caught error:', {
      name: error.name || 'Error',
      isQuotaError: isQuotaExceededError(error),
    });
  }

  handleRetry = () => {
    this.setState({
      hasError: false,
      errorMessage: '',
      isQuotaError: false,
    });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="rounded-xl border border-amber-200 dark:border-amber-900/70 bg-amber-50/70 dark:bg-amber-950/30 p-4 sm:p-5 space-y-2.5"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle
              className="w-5 h-5 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="space-y-1 text-sm text-amber-950 dark:text-amber-100">
              <p className="font-semibold">
                {this.state.isQuotaError
                  ? 'Hạn mức đọc/ghi miễn phí trong ngày đã tạm hết'
                  : 'Không thể tải khu vực thảo luận lúc này'}
              </p>
              <p className="text-xs sm:text-sm text-amber-900/90 dark:text-amber-200/90 leading-relaxed">
                {this.state.isQuotaError ? (
                  <>
                    Hạn mức miễn phí (Spark) sẽ tự động làm mới vào ngày hôm sau. Bạn có thể kiểm tra cấu hình cơ sở dữ liệu tại{' '}
                    <a
                      href={`https://console.firebase.google.com/project/${FIREBASE_PROJECT_ID}/firestore/databases/${FIREBASE_DATABASE_ID}/data?openUpgradeDialog=true`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline font-medium"
                    >
                      Firebase Console
                    </a>
                    .
                  </>
                ) : (
                  'Vui lòng kiểm tra kết nối mạng hoặc thử tải lại mục thảo luận.'
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={this.handleRetry}
            className="inline-flex items-center gap-1.5 min-h-9 px-3 py-1.5 rounded-lg border border-amber-300 dark:border-amber-800 bg-white dark:bg-slate-900 text-xs font-medium text-amber-900 dark:text-amber-200 hover:bg-amber-100/60 dark:hover:bg-amber-950/60 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Thử lại</span>
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
