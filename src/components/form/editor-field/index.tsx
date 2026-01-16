import {
  Editor,
  EditorProvider,
  Toolbar,
  BtnBold,
  BtnItalic,
  BtnUnderline,
  BtnStrikeThrough,
  BtnLink,
  BtnNumberedList,
  BtnBulletList,
  BtnUndo,
  BtnRedo,
  BtnStyles,
} from 'react-simple-wysiwyg';
import { FieldValues, FieldPath, Control } from 'react-hook-form';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import cn from '@/utils/cn';
import { Typography } from '@/components/common/typography';
import './style.scss';
/**
 * Props for the WYSIWYGEditorField component.
 */
type WYSIWYGEditorFieldProps<TFieldValues extends FieldValues, TFieldName extends FieldPath<TFieldValues>> = {
  /**
   * Name of the field in react-hook-form.
   */
  name: TFieldName;
  /**
   * Control object from react-hook-form.
   */
  control: Control<TFieldValues>;
  /**
   * Label for the editor.
   */
  label?: string;
  /**
   * Boolean value indicating whether the component is disabled.
   */
  disabled?: boolean;
  /**
   * Additional class name for styling.
   */
  className?: string;
  /**
   * Additional class name for the form wrapper.
   */
  formClass?: string;
  /**
   * Whether the editor is mandatory.
   */
  isRequired?: boolean;
  onChange?: (val: string) => void;
};

/**
 * A reusable component representing a WYSIWYG editor input field.
 * @param {WYSIWYGEditorFieldProps} props - The props for the WYSIWYGEditorField component.
 * @returns {JSX.Element} A JSX element representing the WYSIWYGEditorField component.
 */
const EditorField = <TFieldValues extends FieldValues, TFieldName extends FieldPath<TFieldValues>>({
  name,
  control,
  label,
  disabled,
  className,
  formClass,
  isRequired,
  onChange,
}: WYSIWYGEditorFieldProps<TFieldValues, TFieldName>): JSX.Element => {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className={formClass}>
          {label && (
            <FormLabel className="flex mb-2">
              <Typography variant="body" className="text-base">
                {label}
              </Typography>
              {isRequired && <span className="text-red-500">*</span>}
            </FormLabel>
          )}
          <FormControl>
            <EditorProvider>
              <Editor
                value={field.value || ''}
                onChange={(e) => {
                  field.onChange(e.target.value);
                  onChange?.(e.target.value);
                }}
                disabled={disabled}
                className={cn('', className)}
              >
                {/* Add a toolbar with multiple buttons */}
                <Toolbar>
                  <BtnBold />
                  <BtnItalic />
                  <BtnUnderline />
                  <BtnStrikeThrough />
                  <BtnLink />
                  <BtnNumberedList />
                  <BtnBulletList />
                  <BtnStyles />
                  <BtnUndo />
                  <BtnRedo />
                </Toolbar>
              </Editor>
            </EditorProvider>
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
};

export default EditorField;
