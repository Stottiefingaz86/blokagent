'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import Link from 'next/link'

interface Site {
  id: string
  domain: string
  apiKey: string
  status: 'active' | 'inactive' | 'suspended'
  createdAt: string
  lastActivity: string
  totalRequests: number
  blockedRequests: number
}

interface Subscription {
  id: string
  status: 'active' | 'canceled' | 'past_due'
  plan: 'starter' | 'pro' | 'enterprise'
  currentPeriodEnd: string
  cancelAtPeriodEnd: boolean
}

interface BillingInfo {
  email: string
  name: string
  cardLast4: string
  cardBrand: string
  nextBillingDate: string
}

export default function AccountPage() {
  const { data: session } = useSession()
  const [selectedTab, setSelectedTab] = useState<'overview' | 'sites' | 'billing' | 'settings'>('overview')
  const [sites, setSites] = useState<Site[]>([])
  const [subscription, setSubscription] = useState<Subscription | null>(null)
  const [billingInfo, setBillingInfo] = useState<BillingInfo | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (session) {
      fetchAccountData()
    }
  }, [session])

  const fetchAccountData = async () => {
    try {
      // Fetch sites
      const sitesResponse = await fetch('/api/account/sites')
      const sitesData = await sitesResponse.json()
      setSites(sitesData.sites || [])

      // Fetch subscription
      const subscriptionResponse = await fetch('/api/account/subscription')
      const subscriptionData = await subscriptionResponse.json()
      setSubscription(subscriptionData.subscription)

      // Fetch billing info
      const billingResponse = await fetch('/api/account/billing')
      const billingData = await billingResponse.json()
      setBillingInfo(billingData.billing)
    } catch (error) {
      console.error('Failed to fetch account data:', error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-green-600 bg-green-50 border-green-200'
      case 'inactive': return 'text-gray-600 bg-gray-50 border-gray-200'
      case 'suspended': return 'text-red-600 bg-red-50 border-red-200'
      default: return 'text-gray-600 bg-gray-50 border-gray-200'
    }
  }

  const getPlanColor = (plan: string) => {
    switch (plan) {
      case 'enterprise': return 'text-purple-600 bg-purple-50 border-purple-200'
      case 'pro': return 'text-blue-600 bg-blue-50 border-blue-200'
      case 'starter': return 'text-green-600 bg-green-50 border-green-200'
      default: return 'text-gray-600 bg-gray-50 border-gray-200'
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">Account Access Required</h1>
            <p className="text-gray-600 mb-8">Please sign in to manage your account.</p>
            <Link
              href="/login"
              className="inline-flex items-center px-6 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-all"
            >
              Sign In
            </Link>
          </div>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-8"></div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-32 bg-gray-200 rounded-xl"></div>
              ))}
            </div>
            <div className="h-96 bg-gray-200 rounded-xl"></div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Account Settings</h1>
          <p className="text-gray-600">Manage your account, sites, and billing</p>
        </div>

        {/* Tab Navigation */}
        <div className="flex space-x-1 bg-white rounded-xl p-1 mb-8 shadow-sm">
          {[
            { id: 'overview', label: 'Overview', icon: '👤' },
            { id: 'sites', label: 'My Sites', icon: '🌐' },
            { id: 'billing', label: 'Billing', icon: '💳' },
            { id: 'settings', label: 'Settings', icon: '⚙️' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSelectedTab(tab.id as any)}
              className={`flex-1 flex items-center justify-center px-4 py-2 rounded-lg font-medium transition-all ${
                selectedTab === tab.id
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              <span className="mr-2">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {selectedTab === 'overview' && (
          <div className="space-y-8">
            {/* Account Summary */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
              <div className="p-6 border-b border-gray-100">
                <h2 className="text-xl font-semibold text-gray-900">Account Summary</h2>
              </div>
              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-blue-600 mb-2">{sites.length}</div>
                    <div className="text-sm text-gray-600">Active Sites</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-green-600 mb-2">
                      {subscription?.plan ? subscription.plan.charAt(0).toUpperCase() + subscription.plan.slice(1) : 'Free'}
                    </div>
                    <div className="text-sm text-gray-600">Current Plan</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-purple-600 mb-2">
                      {sites.reduce((total, site) => total + site.totalRequests, 0).toLocaleString()}
                    </div>
                    <div className="text-sm text-gray-600">Total Requests</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Profile Info */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
              <div className="p-6 border-b border-gray-100">
                <h2 className="text-xl font-semibold text-gray-900">Profile Information</h2>
              </div>
              <div className="p-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Email</label>
                    <p className="mt-1 text-sm text-gray-900">{session.user?.email}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Name</label>
                    <p className="mt-1 text-sm text-gray-900">{session.user?.name || 'Not provided'}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Member Since</label>
                    <p className="mt-1 text-sm text-gray-900">
                      {session.user?.createdAt ? formatDate(session.user.createdAt) : 'Unknown'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Link
                href="/install"
                className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow"
              >
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                    <span className="text-2xl">➕</span>
                  </div>
                  <div className="ml-4">
                    <h3 className="font-semibold text-gray-900">Add New Site</h3>
                    <p className="text-sm text-gray-600">Install BlokAgent on another website</p>
                  </div>
                </div>
              </Link>

              <Link
                href="/pricing"
                className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow"
              >
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                    <span className="text-2xl">💳</span>
                  </div>
                  <div className="ml-4">
                    <h3 className="font-semibold text-gray-900">Upgrade Plan</h3>
                    <p className="text-sm text-gray-600">Get more features and higher limits</p>
                  </div>
                </div>
              </Link>
            </div>
          </div>
        )}

        {/* Sites Tab */}
        {selectedTab === 'sites' && (
          <div className="space-y-8">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
              <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">My Sites</h2>
                  <p className="text-sm text-gray-600 mt-1">Websites with BlokAgent installed</p>
                </div>
                <Link
                  href="/install"
                  className="inline-flex items-center px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-all"
                >
                  Add Site
                </Link>
              </div>
              <div className="p-6">
                {sites.length > 0 ? (
                  <div className="space-y-4">
                    {sites.map((site) => (
                      <div key={site.id} className="border border-gray-200 rounded-xl p-6">
                        <div className="flex items-center justify-between mb-4">
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900">{site.domain}</h3>
                            <p className="text-sm text-gray-600">API Key: {site.apiKey}</p>
                          </div>
                          <span className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full border ${getStatusColor(site.status)}`}>
                            {site.status.charAt(0).toUpperCase() + site.status.slice(1)}
                          </span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                          <div>
                            <span className="text-gray-600">Total Requests:</span>
                            <span className="ml-2 font-semibold">{site.totalRequests.toLocaleString()}</span>
                          </div>
                          <div>
                            <span className="text-gray-600">Blocked:</span>
                            <span className="ml-2 font-semibold text-red-600">{site.blockedRequests.toLocaleString()}</span>
                          </div>
                          <div>
                            <span className="text-gray-600">Last Activity:</span>
                            <span className="ml-2 font-semibold">{formatDate(site.lastActivity)}</span>
                          </div>
                        </div>
                        <div className="mt-4 flex space-x-2">
                          <button className="text-blue-600 hover:text-blue-900 text-sm font-medium">
                            View Analytics
                          </button>
                          <button className="text-gray-600 hover:text-gray-900 text-sm font-medium">
                            Edit Settings
                          </button>
                          <button className="text-red-600 hover:text-red-900 text-sm font-medium">
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <span className="text-2xl">🌐</span>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No sites yet</h3>
                    <p className="text-gray-600 mb-6">Get started by adding your first website</p>
                    <Link
                      href="/install"
                      className="inline-flex items-center px-6 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-all"
                    >
                      Add Your First Site
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Billing Tab */}
        {selectedTab === 'billing' && (
          <div className="space-y-8">
            {/* Current Plan */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
              <div className="p-6 border-b border-gray-100">
                <h2 className="text-xl font-semibold text-gray-900">Current Plan</h2>
              </div>
              <div className="p-6">
                {subscription ? (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">
                          {subscription.plan.charAt(0).toUpperCase() + subscription.plan.slice(1)} Plan
                        </h3>
                        <p className="text-sm text-gray-600">
                          {subscription.cancelAtPeriodEnd ? 'Cancels on ' : 'Renews on '}
                          {formatDate(subscription.currentPeriodEnd)}
                        </p>
                      </div>
                      <span className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full border ${getPlanColor(subscription.plan)}`}>
                        {subscription.status.charAt(0).toUpperCase() + subscription.status.slice(1)}
                      </span>
                    </div>
                    <div className="flex space-x-2">
                      <button className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-all">
                        Manage Subscription
                      </button>
                      {!subscription.cancelAtPeriodEnd && (
                        <button className="px-4 py-2 border border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition-all">
                          Cancel Plan
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No active subscription</h3>
                    <p className="text-gray-600 mb-4">Upgrade to unlock more features</p>
                    <Link
                      href="/pricing"
                      className="inline-flex items-center px-6 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-all"
                    >
                      View Plans
                    </Link>
                  </div>
                )}
              </div>
            </div>

            {/* Billing Information */}
            {billingInfo && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
                <div className="p-6 border-b border-gray-100">
                  <h2 className="text-xl font-semibold text-gray-900">Billing Information</h2>
                </div>
                <div className="p-6">
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Name</label>
                      <p className="mt-1 text-sm text-gray-900">{billingInfo.name}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Email</label>
                      <p className="mt-1 text-sm text-gray-900">{billingInfo.email}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Payment Method</label>
                      <p className="mt-1 text-sm text-gray-900">
                        {billingInfo.cardBrand} ending in {billingInfo.cardLast4}
                      </p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Next Billing Date</label>
                      <p className="mt-1 text-sm text-gray-900">{formatDate(billingInfo.nextBillingDate)}</p>
                    </div>
                  </div>
                  <div className="mt-6">
                    <button className="text-blue-600 hover:text-blue-900 text-sm font-medium">
                      Update Billing Information
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Billing History */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
              <div className="p-6 border-b border-gray-100">
                <h2 className="text-xl font-semibold text-gray-900">Billing History</h2>
              </div>
              <div className="p-6">
                <div className="text-center py-8">
                  <p className="text-gray-600">No billing history available</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Settings Tab */}
        {selectedTab === 'settings' && (
          <div className="space-y-8">
            {/* Notification Settings */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
              <div className="p-6 border-b border-gray-100">
                <h2 className="text-xl font-semibold text-gray-900">Notification Settings</h2>
              </div>
              <div className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium text-gray-900">Email Notifications</h3>
                    <p className="text-sm text-gray-600">Receive alerts about security threats</p>
                  </div>
                  <input
                    type="checkbox"
                    defaultChecked
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium text-gray-900">Weekly Reports</h3>
                    <p className="text-sm text-gray-600">Get weekly summaries of your site activity</p>
                  </div>
                  <input
                    type="checkbox"
                    defaultChecked
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium text-gray-900">Billing Alerts</h3>
                    <p className="text-sm text-gray-600">Notifications about billing and subscription</p>
                  </div>
                  <input
                    type="checkbox"
                    defaultChecked
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* Security Settings */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
              <div className="p-6 border-b border-gray-100">
                <h2 className="text-xl font-semibold text-gray-900">Security Settings</h2>
              </div>
              <div className="p-6 space-y-4">
                <div>
                  <button className="text-blue-600 hover:text-blue-900 text-sm font-medium">
                    Change Password
                  </button>
                </div>
                <div>
                  <button className="text-blue-600 hover:text-blue-900 text-sm font-medium">
                    Enable Two-Factor Authentication
                  </button>
                </div>
                <div>
                  <button className="text-blue-600 hover:text-blue-900 text-sm font-medium">
                    View Login History
                  </button>
                </div>
              </div>
            </div>

            {/* Danger Zone */}
            <div className="bg-white rounded-2xl shadow-sm border border-red-200">
              <div className="p-6 border-b border-red-200">
                <h2 className="text-xl font-semibold text-red-900">Danger Zone</h2>
              </div>
              <div className="p-6 space-y-4">
                <div>
                  <h3 className="font-medium text-red-900 mb-2">Delete Account</h3>
                  <p className="text-sm text-red-600 mb-4">
                    This action cannot be undone. This will permanently delete your account and all associated data.
                  </p>
                  <button className="px-4 py-2 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition-all">
                    Delete Account
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
