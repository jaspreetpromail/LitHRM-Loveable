import React, { useRef, forwardRef, useImperativeHandle } from 'react';
import ReactEmailEditor, { EditorRef } from 'react-email-editor';

export interface EmailEditorRef {
  exportHtml: () => Promise<{ html: string; design: any }>;
  loadDesign: (design: any) => void;
}

interface EmailEditorProps {
  onReady?: () => void;
  initialDesign?: any;
}

const EmailEditor = forwardRef<EmailEditorRef, EmailEditorProps>(
  ({ onReady, initialDesign }, ref) => {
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
      <div style={{ 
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
          }}
        />
      </div>
    );
  }
);

EmailEditor.displayName = 'EmailEditor';

export default EmailEditor;
