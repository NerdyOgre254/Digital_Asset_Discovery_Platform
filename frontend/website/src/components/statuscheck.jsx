// Status check function - logs status to console
// Note: This is a one-time action, not using SWR as data isn't rendered
const StatusCheck = async () => {
  try {
    const response = await fetch("/status");
    const status = await response.text();
    console.log("Status:", status);
  } catch (error) {
    console.error("Error fetching status: ", error);
  }
};

export default StatusCheck;
