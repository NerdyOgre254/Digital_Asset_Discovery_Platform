import { Input } from '../@/components/ui/input';
import { cn } from '../@/lib/utils';

function InputField({
  value,
  onChangeText,
  placeholder,
  className = '',
  secureTextEntry = false,
  onSubmitEditing,
  ...props
}) {
  return (
    <Input
      className={cn('bg-white h-12 w-80 rounded-sm', className)}
      placeholder={placeholder}
      value={value}
      onChangeText={onChangeText}
      secureTextEntry={secureTextEntry}
      onSubmitEditing={onSubmitEditing}
      {...props}
    />
  );
}

export default InputField;
