import { Text, TouchableOpacity } from 'react-native';

function AppButton({title, onPress, variant = 'primary', size = 'default', className = '', disabled = false}) {
    const baseClasses = 'items-center justify-center rounded-sm border my-sm px-md py-md';

    const variantClasses = {
        primary: 'bg-primary border-primary',
        secondary: 'bg-background border-background',
        success: 'bg-status-success border-status-success',
        disabled: 'bg-disabled border-disabled'
    };

    const sizeClasses = {
        default: 'w-45',
        small: 'w-32',
        large: 'w-60'
    };

    const buttonClasses = `${baseClasses} ${variantClasses[disabled ? 'disabled' : variant]} ${sizeClasses[size]} ${className}`;

    return (
        <TouchableOpacity
            className={buttonClasses}
            onPress={onPress}
            disabled={disabled}
        >
            <Text className="text-white text-button font-bold">
                {title}
            </Text>
        </TouchableOpacity>
    );
}

export default AppButton;