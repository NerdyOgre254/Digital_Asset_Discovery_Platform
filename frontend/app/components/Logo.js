import { Text as UIText } from "@/components/ui/text";

function Logo(props) {
  return (
    <UIText
      className="self-center bg-white border border-border-light rounded-xl text-grey-icon text-display-medium mx-lg px-sm py-md"
      style={[{ lineHeight: 48 }, props.style]}
    >
      Scan House
    </UIText>
  );
}

export default Logo;
