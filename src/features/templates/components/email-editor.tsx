import React, { useRef, forwardRef, useImperativeHandle } from 'react';
import ReactEmailEditor, { EditorRef } from 'react-email-editor';

export interface EmailEditorRef {
  exportHtml: () => Promise<{ html: string; design: any }>;
  loadDesign: (design: any) => void;
}

interface EmailEditorProps {
  onReady?: () => void;
  initialDesign?: any;
  className?: string;
}

const EmailEditor = forwardRef<EmailEditorRef, EmailEditorProps>(
  ({ onReady, initialDesign, className }, ref) => {
    const emailEditorRef = useRef<EditorRef>(null);

    const exportHtml = (): Promise<{ html: string; design: any }> => {
      return new Promise((resolve, reject) => {
        if (!emailEditorRef.current || !emailEditorRef.current.editor) {
          reject(new Error('Email editor is not initialized'));
          return;
        }
        emailEditorRef.current.editor.exportHtml((data) => {
          const { html, design } = data;
          resolve({ html, design });
        });
      });
    };

    const loadDesign = (design: any) => {
      if (emailEditorRef.current?.editor) {
        emailEditorRef.current.editor.loadDesign(design);
      }
    };

    useImperativeHandle(ref, () => ({
      exportHtml,
      loadDesign,
    }));

    React.useEffect(() => {
      if (initialDesign && emailEditorRef.current?.editor) {
        emailEditorRef.current.editor.loadDesign(initialDesign);
      }
    }, [initialDesign]);

    const handleReady = () => {
      if (initialDesign && emailEditorRef.current?.editor) {
        emailEditorRef.current.editor.loadDesign(initialDesign);
      }
      onReady?.();
    };

    return (
      <div
        className={className}
        style={{
          display: 'flex',
          flexDirection: 'column',
          height: 'calc(100vh - 200px)',
          minHeight: '500px',
          width: '100%'
        }}>
        <ReactEmailEditor
          ref={emailEditorRef}
          onReady={handleReady}
          style={{
            flex: 1,
            minHeight: '100%',
            width: '100%',
            display: 'flex',
            flexDirection: 'column'
          }}
          options={{
            appearance: {
              theme: 'dark',
              panels: {
                tools: {
                  dock: 'left',
                },
              },
            },
            // tools: {
            //   heading: {
            //     properties: {
            //       backgroundColor: {
            //         editor: {
            //           name: 'color_picker',
            //         },
            //         label: 'Background Color',
            //         defaultValue: 'transparent',
            //       },
            //     },
            //   },
            // },
            mergeTags: {
              first_name: {
                name: "First Name",
                value: "{{first_name}}",
                sample: "John"
              },
              last_name: {
                name: "Last Name",
                value: "{{last_name}}",
                sample: "Doe"
              },
              email: {
                name: "Email",
                value: "{{email}}",
                sample: "john@example.com"
              },
              company_name: {
                name: "Company Name",
                value: "{{ company_name }}",
                sample: "My Company"
              },
              current_date: {
                name: "Current Date",
                value: "{{current_date}}",
                sample: "2024-01-01"
              },
              verification_url: {
                name: "Verification Url",
                value: "{{verification_url}}",
                sample: "https://example.com/verify"
              },
              reset_password_url: {
                name: "Reset Password Url",
                value: "{{reset_password_url}}",
                sample: "https://example.com/reset"
              },
            }
          }}
        />
      </div>
    );
  }
);

EmailEditor.displayName = 'EmailEditor';

export default EmailEditor;
