import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  FileText,
  MessageCircle,
  AlertCircle,
  MapPin,
  Moon,
  Sun,
  LogOut,
  Shield,
  BookOpen,
  User,
} from "lucide-react-native";
import GridBackground from "@/components/GridBackground";
import SOSButton from "@/components/SOSButton";
import { useApp } from "@/context/AppContext";
import { useTheme } from "@/utils/useTheme";
import ErrorModal from "@/components/ErrorModal";
import {
  logoutUser,
  getErpStudentAttendance,
  getErpStudentMarks,
  getErpStudentFeesStatus,
  getErpStudentFeePayments,
  getErpNotifications,
  getErpProfile,
  getErpStudents,
} from "@/utils/api";

export default function HomePage() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { sendSOSAlert, isErpAvailable } = useApp();
  const { colors, toggleTheme, isDark } = useTheme();

  const [location, setLocation] = useState(null);
  const [locationName, setLocationName] = useState("Getting location...");
  const [loadingLocation, setLoadingLocation] = useState(true);
  const [sosError, setSOSError] = useState(null);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [activeTab, setActiveTab] = useState("safety");
  const [academicsLoading, setAcademicsLoading] = useState(false);
  const [academicsError, setAcademicsError] = useState(null);
  const [attendance, setAttendance] = useState([]);
  const [marks, setMarks] = useState([]);
  const [feeStatus, setFeeStatus] = useState(null);
  const [feePayments, setFeePayments] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [profile, setProfile] = useState(null);
  const [studentDetails, setStudentDetails] = useState(null);
  const [erpLoaded, setErpLoaded] = useState(false);

  useEffect(() => {
    // Get user location
    if (Platform.OS !== "web") {
      (async () => {
        try {
          const Location = await import("expo-location");
          const { status } = await Location.requestForegroundPermissionsAsync();
          if (status === "granted") {
            const loc = await Location.getCurrentPositionAsync({});
            setLocation({
              latitude: loc.coords.latitude,
              longitude: loc.coords.longitude,
              latitudeDelta: 0.005,
              longitudeDelta: 0.005,
            });

            // Reverse geocode to get location name
            const address = await Location.reverseGeocodeAsync({
              latitude: loc.coords.latitude,
              longitude: loc.coords.longitude,
            });

            if (address && address.length > 0) {
              const addr = address[0];
              const name =
                addr.street || addr.name || addr.district || "Current Location";
              setLocationName(name);
            } else {
              setLocationName(
                `${loc.coords.latitude.toFixed(4)}, ${loc.coords.longitude.toFixed(4)}`,
              );
            }
            setLoadingLocation(false);
          } else {
            setLocationName("Location permission denied");
            setLoadingLocation(false);
          }
        } catch (error) {
          console.error("Error getting location:", error);
          setLocationName("Unable to get location");
          setLoadingLocation(false);
        }
      })();
    } else {
      // Mock location for web preview
      setLocation({
        latitude: 37.7749,
        longitude: -122.4194,
        latitudeDelta: 0.005,
        longitudeDelta: 0.005,
      });
      setLocationName("Market Street, San Francisco");
      setLoadingLocation(false);
    }
  }, []);

  useEffect(() => {
    if (!isErpAvailable) {
      return;
    }
    if ((activeTab === "academics" || activeTab === "profile") && !erpLoaded) {
      loadErpData();
    }
  }, [activeTab, isErpAvailable, erpLoaded]);

  const handleSOSTrigger = () => {
    try {
      sendSOSAlert();
      router.push("/sos-alert");
    } catch (error) {
      console.error('SOS trigger error:', error);
      setSOSError({
        status: error.status || 500,
        message: 'Failed to trigger SOS alert',
        type: error.type || 'ERROR',
        detail: error.detail,
      });
      setShowErrorModal(true);
    }
  };

  const handleLogout = async () => {
    try {
      await logoutUser();
      router.replace("/login");
    } catch (error) {
      console.error('Logout error:', error);
      // Even if logout fails, redirect to login
      router.replace("/login");
    }
  };

  const loadErpData = async () => {
    try {
      setAcademicsError(null);
      setAcademicsLoading(true);

      const [profileData, studentsData] = await Promise.all([
        getErpProfile(),
        getErpStudents(),
      ]);

      let resolvedStudent = null;
      if (Array.isArray(studentsData) && profileData) {
        resolvedStudent =
          studentsData.find(
            (s) => s.user && s.user.id === profileData.id
          ) ||
          studentsData.find(
            (s) =>
              s.user &&
              s.user.email &&
              profileData.email &&
              s.user.email.toLowerCase() === profileData.email.toLowerCase()
          ) ||
          studentsData[0];
      }

      const studentId = resolvedStudent?.id;

      const [
        attendanceData,
        marksData,
        feesStatusData,
        feePaymentsData,
        notificationsData,
      ] = await Promise.all([
        getErpStudentAttendance(studentId),
        getErpStudentMarks(studentId),
        getErpStudentFeesStatus(studentId),
        getErpStudentFeePayments(studentId),
        getErpNotifications(),
      ]);

      setProfile(profileData);
      setStudentDetails(resolvedStudent);
      setAttendance(Array.isArray(attendanceData) ? attendanceData : []);
      setMarks(Array.isArray(marksData) ? marksData : []);
      setFeeStatus(feesStatusData || null);
      setFeePayments(Array.isArray(feePaymentsData) ? feePaymentsData : []);
      setNotifications(Array.isArray(notificationsData) ? notificationsData : []);
      setErpLoaded(true);
    } catch (error) {
      console.error("ERP data load error:", error);
      setAcademicsError({
        status: error.status || 500,
        message: error.message || "Failed to load academic data",
        type: error.type || "ERROR",
        detail: error.detail,
      });
      setErpLoaded(true);
    } finally {
      setAcademicsLoading(false);
    }
  };

  const headerTitle =
    activeTab === "academics"
      ? "Academics"
      : activeTab === "profile"
      ? "Profile"
      : "Safety";

  const headerSubtitle =
    activeTab === "academics"
      ? "View attendance, marks and fees"
      : activeTab === "profile"
      ? "Manage your student profile"
      : "Stay safe on campus";

  return (
    <GridBackground>
      <StatusBar style={colors.statusBar} />
      <View
        style={{
          flex: 1,
          paddingHorizontal: 20,
          paddingTop: insets.top + 20,
          paddingBottom: insets.bottom + 20,
        }}
      >
        <View style={{ marginBottom: 20 }}>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "flex-start",
            }}
          >
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  fontSize: 32,
                  fontWeight: "bold",
                  color: colors.text,
                  marginBottom: 4,
                }}
              >
                {headerTitle}
              </Text>
              <Text style={{ fontSize: 16, color: colors.textSecondary }}>
                {headerSubtitle}
              </Text>
            </View>
            <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
              <TouchableOpacity
                onPress={toggleTheme}
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 22,
                  backgroundColor: colors.surface,
                  alignItems: "center",
                  justifyContent: "center",
                  shadowColor: colors.primary,
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.1,
                  shadowRadius: 4,
                  elevation: 2,
                }}
              >
                {isDark ? (
                  <Sun size={22} color={colors.primary} />
                ) : (
                  <Moon size={22} color={colors.primary} />
                )}
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleLogout}
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 22,
                  backgroundColor: colors.surface,
                  alignItems: "center",
                  justifyContent: "center",
                  shadowColor: colors.primary,
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.1,
                  shadowRadius: 4,
                  elevation: 2,
                }}
              >
                <LogOut size={22} color="#EF4444" />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View style={{ flex: 1, marginBottom: 16 }}>
          {activeTab === "safety" && (
            <>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  backgroundColor: colors.surface,
                  paddingVertical: 12,
                  paddingHorizontal: 16,
                  borderRadius: 12,
                  marginBottom: 24,
                  shadowColor: colors.primary,
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.1,
                  shadowRadius: 4,
                  elevation: 2,
                }}
              >
                <MapPin size={20} color={colors.primary} />
                {loadingLocation ? (
                  <ActivityIndicator
                    size="small"
                    color={colors.primary}
                    style={{ marginLeft: 8 }}
                  />
                ) : (
                  <Text
                    style={{
                      marginLeft: 8,
                      fontSize: 14,
                      fontWeight: "600",
                      color: colors.text,
                      flex: 1,
                    }}
                  >
                    {locationName}
                  </Text>
                )}
              </View>

              <View
                style={{
                  alignItems: "center",
                  justifyContent: "center",
                  marginVertical: 30,
                }}
              >
                <SOSButton onSOSTrigger={handleSOSTrigger} />
              </View>

              <View style={{ marginTop: 20 }}>
                <View
                  style={{
                    flexDirection: "row",
                    gap: 12,
                    marginBottom: 12,
                  }}
                >
                  <TouchableOpacity
                    style={{
                      flex: 1,
                      backgroundColor: colors.surface,
                      borderRadius: 16,
                      paddingVertical: 24,
                      paddingHorizontal: 16,
                      alignItems: "center",
                      justifyContent: "center",
                      shadowColor: colors.primary,
                      shadowOffset: { width: 0, height: 2 },
                      shadowOpacity: 0.1,
                      shadowRadius: 8,
                      elevation: 3,
                      minHeight: 130,
                    }}
                    onPress={() => router.push("/incidents")}
                    activeOpacity={0.7}
                  >
                    <View
                      style={{
                        width: 56,
                        height: 56,
                        borderRadius: 28,
                        backgroundColor: colors.primaryLight,
                        alignItems: "center",
                        justifyContent: "center",
                        marginBottom: 12,
                      }}
                    >
                      <AlertCircle size={28} color={colors.primary} strokeWidth={2} />
                    </View>
                    <Text
                      style={{
                        fontSize: 14,
                        fontWeight: "600",
                        color: colors.text,
                        textAlign: "center",
                        lineHeight: 18,
                      }}
                    >
                      My Incidents
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={{
                      flex: 1,
                      backgroundColor: colors.surface,
                      borderRadius: 16,
                      paddingVertical: 24,
                      paddingHorizontal: 16,
                      alignItems: "center",
                      justifyContent: "center",
                      shadowColor: colors.primary,
                      shadowOffset: { width: 0, height: 2 },
                      shadowOpacity: 0.1,
                      shadowRadius: 8,
                      elevation: 3,
                      minHeight: 130,
                    }}
                    onPress={() => router.push("/chat")}
                    activeOpacity={0.7}
                  >
                    <View
                      style={{
                        width: 56,
                        height: 56,
                        borderRadius: 28,
                        backgroundColor: colors.primaryLight,
                        alignItems: "center",
                        justifyContent: "center",
                        marginBottom: 12,
                      }}
                    >
                      <MessageCircle
                        size={28}
                        color={colors.primary}
                        strokeWidth={2}
                      />
                    </View>
                    <Text
                      style={{
                        fontSize: 14,
                        fontWeight: "600",
                        color: colors.text,
                        textAlign: "center",
                        lineHeight: 18,
                      }}
                    >
                      Chat
                    </Text>
                  </TouchableOpacity>
                </View>

                <TouchableOpacity
                  style={{
                    backgroundColor: colors.surface,
                    borderRadius: 16,
                    paddingVertical: 32,
                    paddingHorizontal: 20,
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "center",
                    shadowColor: colors.primary,
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.1,
                    shadowRadius: 8,
                    elevation: 3,
                    minHeight: 110,
                  }}
                  onPress={() => router.push("/report")}
                  activeOpacity={0.7}
                >
                  <View
                    style={{
                      width: 56,
                      height: 56,
                      borderRadius: 28,
                      backgroundColor: colors.primaryLight,
                      alignItems: "center",
                      justifyContent: "center",
                      marginRight: 16,
                    }}
                  >
                    <FileText size={28} color={colors.primary} strokeWidth={2} />
                  </View>
                  <Text
                    style={{
                      fontSize: 18,
                      fontWeight: "bold",
                      color: colors.text,
                      letterSpacing: 0.5,
                    }}
                  >
                    Report Incident
                  </Text>
                </TouchableOpacity>
              </View>

              <ErrorModal
                visible={showErrorModal}
                error={sosError}
                onDismiss={() => setShowErrorModal(false)}
              />
            </>
          )}

          {activeTab === "academics" && (
            <View style={{ flex: 1 }}>
              {!isErpAvailable ? (
                <View
                  style={{
                    flex: 1,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text
                    style={{
                      fontSize: 16,
                      color: colors.textSecondary,
                      textAlign: "center",
                    }}
                  >
                    Academic services are unavailable. ERP login failed.
                  </Text>
                </View>
              ) : academicsLoading ? (
                <View
                  style={{
                    flex: 1,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <ActivityIndicator size="large" color={colors.primary} />
                </View>
              ) : (
                <View style={{ flex: 1 }}>
                  {academicsError && (
                    <View
                      style={{
                        paddingVertical: 10,
                        paddingHorizontal: 12,
                        borderRadius: 10,
                        backgroundColor: "#F97316",
                        marginBottom: 16,
                      }}
                    >
                      <Text
                        style={{
                          color: "#FFF",
                          fontSize: 13,
                          fontWeight: "600",
                        }}
                      >
                        {academicsError.message}
                      </Text>
                    </View>
                  )}

                  <TouchableOpacity
                    style={{
                      alignSelf: "flex-end",
                      marginBottom: 12,
                      paddingVertical: 6,
                      paddingHorizontal: 12,
                      borderRadius: 999,
                      backgroundColor: colors.surface,
                      shadowColor: colors.primary,
                      shadowOffset: { width: 0, height: 1 },
                      shadowOpacity: 0.1,
                      shadowRadius: 2,
                      elevation: 1,
                    }}
                    onPress={loadErpData}
                    disabled={academicsLoading}
                  >
                    <Text
                      style={{
                        fontSize: 12,
                        fontWeight: "600",
                        color: colors.primary,
                      }}
                    >
                      Refresh
                    </Text>
                  </TouchableOpacity>

                  <View
                    style={{
                      backgroundColor: colors.surface,
                      borderRadius: 16,
                      padding: 16,
                      marginBottom: 16,
                      shadowColor: colors.primary,
                      shadowOffset: { width: 0, height: 2 },
                      shadowOpacity: 0.08,
                      shadowRadius: 6,
                      elevation: 2,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 14,
                        fontWeight: "700",
                        color: colors.text,
                        marginBottom: 8,
                      }}
                    >
                      Attendance
                    </Text>
                    {attendance && attendance.length > 0 ? (
                      <>
                        <Text
                          style={{
                            fontSize: 28,
                            fontWeight: "800",
                            color: colors.primary,
                            marginBottom: 4,
                          }}
                        >
                          {Math.round(
                            (attendance.reduce(
                              (sum, item) =>
                                sum +
                                (item.classes_held
                                  ? (item.classes_attended / item.classes_held) *
                                    100
                                  : 0),
                              0
                            ) / attendance.length) || 0
                          )}
                          %
                        </Text>
                        <Text
                          style={{
                            fontSize: 12,
                            color: colors.textSecondary,
                          }}
                        >
                          Based on {attendance.length} records
                        </Text>
                      </>
                    ) : (
                      <Text
                        style={{
                          fontSize: 13,
                          color: colors.textSecondary,
                        }}
                      >
                        No attendance records available.
                      </Text>
                    )}
                  </View>

                  <View
                    style={{
                      backgroundColor: colors.surface,
                      borderRadius: 16,
                      padding: 16,
                      marginBottom: 16,
                      shadowColor: colors.primary,
                      shadowOffset: { width: 0, height: 2 },
                      shadowOpacity: 0.08,
                      shadowRadius: 6,
                      elevation: 2,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 14,
                        fontWeight: "700",
                        color: colors.text,
                        marginBottom: 8,
                      }}
                    >
                      Marks
                    </Text>
                    {marks && marks.length > 0 ? (
                      marks.slice(0, 3).map((item) => (
                        <View
                          key={item.id}
                          style={{
                            flexDirection: "row",
                            justifyContent: "space-between",
                            marginBottom: 6,
                          }}
                        >
                          <Text
                            style={{
                              fontSize: 13,
                              color: colors.text,
                              flex: 1,
                            }}
                            numberOfLines={1}
                          >
                            {item.subject_name}
                          </Text>
                          <Text
                            style={{
                              fontSize: 13,
                              fontWeight: "600",
                              color: colors.primary,
                            }}
                          >
                            {item.total_marks}
                          </Text>
                        </View>
                      ))
                    ) : (
                      <Text
                        style={{
                          fontSize: 13,
                          color: colors.textSecondary,
                        }}
                      >
                        No marks data available.
                      </Text>
                    )}
                  </View>

                  <View
                    style={{
                      backgroundColor: colors.surface,
                      borderRadius: 16,
                      padding: 16,
                      marginBottom: 16,
                      shadowColor: colors.primary,
                      shadowOffset: { width: 0, height: 2 },
                      shadowOpacity: 0.08,
                      shadowRadius: 6,
                      elevation: 2,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 14,
                        fontWeight: "700",
                        color: colors.text,
                        marginBottom: 8,
                      }}
                    >
                      Fees
                    </Text>
                    {feeStatus ? (
                      <>
                        <Text
                          style={{
                            fontSize: 16,
                            fontWeight: "700",
                            color:
                              feeStatus.status === "paid" ? "#22C55E" : "#F97316",
                            marginBottom: 4,
                          }}
                        >
                          {feeStatus.status === "paid" ? "All Clear" : "Pending"}
                        </Text>
                        <Text
                          style={{
                            fontSize: 13,
                            color: colors.textSecondary,
                            marginBottom: 6,
                          }}
                        >
                          Paid: ₹{feeStatus.total_paid} | Due: ₹{feeStatus.total_due}
                        </Text>
                        {feePayments && feePayments.length > 0 && (
                          <Text
                            style={{
                              fontSize: 12,
                              color: colors.textSecondary,
                            }}
                          >
                            Last payment on{" "}
                            {feePayments[0].payment_date}
                          </Text>
                        )}
                      </>
                    ) : (
                      <Text
                        style={{
                          fontSize: 13,
                          color: colors.textSecondary,
                        }}
                      >
                        Fee status not available.
                      </Text>
                    )}
                  </View>

                  <View
                    style={{
                      backgroundColor: colors.surface,
                      borderRadius: 16,
                      padding: 16,
                      shadowColor: colors.primary,
                      shadowOffset: { width: 0, height: 2 },
                      shadowOpacity: 0.08,
                      shadowRadius: 6,
                      elevation: 2,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 14,
                        fontWeight: "700",
                        color: colors.text,
                        marginBottom: 8,
                      }}
                    >
                      Notifications
                    </Text>
                    {notifications && notifications.length > 0 ? (
                      notifications.slice(0, 3).map((item) => (
                        <View
                          key={item.id}
                          style={{
                            marginBottom: 8,
                          }}
                        >
                          <Text
                            style={{
                              fontSize: 13,
                              fontWeight: "600",
                              color: colors.text,
                            }}
                            numberOfLines={1}
                          >
                            {item.title}
                          </Text>
                          <Text
                            style={{
                              fontSize: 12,
                              color: colors.textSecondary,
                            }}
                            numberOfLines={2}
                          >
                            {item.message}
                          </Text>
                        </View>
                      ))
                    ) : (
                      <Text
                        style={{
                          fontSize: 13,
                          color: colors.textSecondary,
                        }}
                      >
                        No notifications yet.
                      </Text>
                    )}
                  </View>
                </View>
              )}
            </View>
          )}

          {activeTab === "profile" && (
            <View style={{ flex: 1 }}>
              {!isErpAvailable ? (
                <View
                  style={{
                    flex: 1,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text
                    style={{
                      fontSize: 16,
                      color: colors.textSecondary,
                      textAlign: "center",
                    }}
                  >
                    Profile details are unavailable. ERP login failed.
                  </Text>
                </View>
              ) : academicsLoading && !erpLoaded ? (
                <View
                  style={{
                    flex: 1,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <ActivityIndicator size="large" color={colors.primary} />
                </View>
              ) : (
                <View
                  style={{
                    flex: 1,
                    backgroundColor: colors.surface,
                    borderRadius: 24,
                    padding: 20,
                    shadowColor: colors.primary,
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: 0.1,
                    shadowRadius: 12,
                    elevation: 3,
                  }}
                >
                  <View
                    style={{
                      alignItems: "center",
                      marginBottom: 20,
                    }}
                  >
                    <View
                      style={{
                        width: 80,
                        height: 80,
                        borderRadius: 40,
                        backgroundColor: colors.primaryLight,
                        alignItems: "center",
                        justifyContent: "center",
                        marginBottom: 12,
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 32,
                          fontWeight: "700",
                          color: colors.primary,
                        }}
                      >
                        {(profile?.first_name?.[0] || "").toUpperCase()}
                      </Text>
                    </View>
                    <Text
                      style={{
                        fontSize: 18,
                        fontWeight: "700",
                        color: colors.text,
                      }}
                    >
                      {profile
                        ? `${profile.first_name} ${profile.last_name}`
                        : "Student"}
                    </Text>
                    <Text
                      style={{
                        fontSize: 13,
                        color: colors.textSecondary,
                        marginTop: 4,
                      }}
                    >
                      {profile?.email || ""}
                    </Text>
                  </View>

                  <View style={{ gap: 10 }}>
                    <View
                      style={{
                        flexDirection: "row",
                        justifyContent: "space-between",
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 13,
                          color: colors.textSecondary,
                        }}
                      >
                        Roll number
                      </Text>
                      <Text
                        style={{
                          fontSize: 14,
                          fontWeight: "600",
                          color: colors.text,
                        }}
                      >
                        {studentDetails?.roll_number || "-"}
                      </Text>
                    </View>

                    <View
                      style={{
                        flexDirection: "row",
                        justifyContent: "space-between",
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 13,
                          color: colors.textSecondary,
                        }}
                      >
                        Course
                      </Text>
                      <Text
                        style={{
                          fontSize: 14,
                          fontWeight: "600",
                          color: colors.text,
                        }}
                        numberOfLines={1}
                      >
                        {studentDetails?.course_name || "-"}
                      </Text>
                    </View>

                    <View
                      style={{
                        flexDirection: "row",
                        justifyContent: "space-between",
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 13,
                          color: colors.textSecondary,
                        }}
                      >
                        Semester
                      </Text>
                      <Text
                        style={{
                          fontSize: 14,
                          fontWeight: "600",
                          color: colors.text,
                        }}
                      >
                        {studentDetails?.semester || "-"}
                      </Text>
                    </View>

                    <View
                      style={{
                        flexDirection: "row",
                        justifyContent: "space-between",
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 13,
                          color: colors.textSecondary,
                        }}
                      >
                        Contact
                      </Text>
                      <Text
                        style={{
                          fontSize: 14,
                          fontWeight: "600",
                          color: colors.text,
                        }}
                      >
                        {studentDetails?.contact_number || profile?.phone || "-"}
                      </Text>
                    </View>

                    <View
                      style={{
                        flexDirection: "row",
                        justifyContent: "space-between",
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 13,
                          color: colors.textSecondary,
                        }}
                      >
                        Address
                      </Text>
                      <Text
                        style={{
                          fontSize: 14,
                          fontWeight: "600",
                          color: colors.text,
                          flex: 1,
                          textAlign: "right",
                        }}
                        numberOfLines={2}
                      >
                        {studentDetails?.address || "-"}
                      </Text>
                    </View>
                  </View>
                </View>
              )}
            </View>
          )}
        </View>

        <View
          style={{
            flexDirection: "row",
            backgroundColor: colors.surface,
            borderRadius: 999,
            padding: 8,
            shadowColor: colors.primary,
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.16,
            shadowRadius: 12,
            elevation: 4,
          }}
        >
          <TouchableOpacity
            style={{
              flex: 1,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              paddingVertical: 10,
              borderRadius: 999,
              backgroundColor:
                activeTab === "safety" ? colors.primary : "transparent",
            }}
            onPress={() => setActiveTab("safety")}
          >
            <Shield
              size={18}
              color={activeTab === "safety" ? "#FFFFFF" : colors.textSecondary}
              style={{ marginRight: 6 }}
            />
            <Text
              style={{
                fontSize: 13,
                fontWeight: "600",
                color: activeTab === "safety" ? "#FFFFFF" : colors.textSecondary,
              }}
            >
              Safety
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={{
              flex: 1,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              paddingVertical: 10,
              borderRadius: 999,
              backgroundColor:
                activeTab === "academics" ? colors.primary : "transparent",
            }}
            onPress={() => setActiveTab("academics")}
          >
            <BookOpen
              size={18}
              color={
                activeTab === "academics" ? "#FFFFFF" : colors.textSecondary
              }
              style={{ marginRight: 6 }}
            />
            <Text
              style={{
                fontSize: 13,
                fontWeight: "600",
                color:
                  activeTab === "academics" ? "#FFFFFF" : colors.textSecondary,
              }}
            >
              Academics
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={{
              flex: 1,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              paddingVertical: 10,
              borderRadius: 999,
              backgroundColor:
                activeTab === "profile" ? colors.primary : "transparent",
            }}
            onPress={() => setActiveTab("profile")}
          >
            <User
              size={18}
              color={activeTab === "profile" ? "#FFFFFF" : colors.textSecondary}
              style={{ marginRight: 6 }}
            />
            <Text
              style={{
                fontSize: 13,
                fontWeight: "600",
                color: activeTab === "profile" ? "#FFFFFF" : colors.textSecondary,
              }}
            >
              Profile
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </GridBackground>
  );
}
