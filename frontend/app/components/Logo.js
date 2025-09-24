import { Text as UIText } from '../@/components/ui/text';

function Logo(props) {
  return (
    <UIText
      className="self-center bg-white border border-border-light rounded-sm text-grey-icon text-display-medium mx-lg p-sm"
      style={props.style}
    >
      Scan House
    </UIText>
  );
}

export default Logo;
