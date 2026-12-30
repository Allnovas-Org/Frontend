// components/steps/Requirements.tsx

import React from "react";
import { Trash2, Plus } from "lucide-react";
import { useFormikContext, Field, FieldArray, ErrorMessage } from "formik";
import type { CatalogueFormValues } from "../CreateCatalogue";

const Requirements: React.FC = () => {
  const { values } = useFormikContext<CatalogueFormValues>();
  return (
    <div className='nova-editor-stage nova-stage-requirements space-y-8 animate-in fade-in duration-500'>
      <section>
        <h3 className='text-lg font-bold text-gray-900'>Requirements</h3>
        <p className='text-sm text-gray-500'>
          Specify what you need from clients to get started on their project.
        </p>
      </section>

      {/* General instructionss */}
      <div className='space-y-2'>
        <label className='text-sm font-semibold text-gray-700'>
          General instructions
        </label>
        <p className='text-xs text-gray-400'>
          Provide overall guidance on what clients should prepare before
          ordering
        </p>
        <Field
          as='textarea'
          name='requirements.general' maxLength={3000}
          placeholder='Provide overall guidance on what clients should prepare before ordering'
          className='w-full h-32 p-4 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-purple-500 outline-none bg-gray-50/20'
        />
        <ErrorMessage name='requirements.general' maxLength={3000}>
          {(msg) => <div className='text-xs text-red-500'>{msg}</div>}
        </ErrorMessage>
      </div>

      {/* Client questionss List */}
      <FieldArray name='requirements.specific'>
        {({ push, remove }) => (
          <div className='space-y-4'>
            <div className='flex justify-between items-center'>
              <div>
                <h4 className='text-sm font-bold text-gray-800'>
                  Client questions
                </h4>
                <p className='text-xs text-gray-400'>
                  List specific information or materials you need from clients
                </p>
              </div>
              <button
                type='button'
                className='flex items-center gap-2 bg-purple-700 text-white px-4 py-2 rounded-lg text-xs font-semibold'
                disabled={values.requirements.specific.length >= 30}
                onClick={() => push({ label: "", required: false })}
              >
                <Plus size={14} /> Add question
              </button>
            </div>
            {values.requirements.specific &&
              values.requirements.specific.length > 0 &&
              values.requirements.specific.map((req, idx) => (
                <div
                  key={idx}
                  className='p-5 border border-gray-100 rounded-xl bg-white shadow-sm flex items-start gap-4'
                >
                  <div className='flex-1 space-y-3'>
                    <Field
                      name={`requirements.specific[${idx}].label`}
                      type='text'
                      placeholder='e.g. Project goals or preferred outcome'
                      className='w-full border border-gray-200 rounded-lg p-3 text-sm focus:ring-2 focus:ring-purple-500'
                    />
                    <ErrorMessage name={`requirements.specific[${idx}].label`}>
                      {(msg) => (
                        <div className='text-xs text-red-500'>{msg}</div>
                      )}
                    </ErrorMessage>
                    <label className='flex items-center gap-2 text-xs text-gray-500 cursor-pointer'>
                      <Field
                        type='checkbox'
                        name={`requirements.specific[${idx}].required`}
                        className='rounded border-gray-300 text-purple-600 focus:ring-0'
                      />
                      Required
                    </label>
                  </div>
                  <button
                    type='button'
                    className='text-gray-400 hover:text-red-500 pt-2'
                    onClick={() => remove(idx)}
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
          </div>
        )}
      </FieldArray>

      <div className="rounded-xl border border-purple-100 p-4">
        <p className="text-sm font-medium">Supporting documents</p>
        <p className="mt-2 text-xs leading-relaxed text-gray-500">
          Describe any documents or materials you need in your
          instructions. Clients can provide written information
          with their service request. File uploads are not currently
          supported in the request form.
        </p>
      </div>

      {/* Additional Info */}
      <div className='space-y-2'>
        <label className='text-sm font-semibold text-gray-700'>
          Additional information (optional)
        </label>
        <p className='text-xs text-gray-400'>
          Any other important information clients should know
        </p>
        <Field
          as='textarea'
          name='requirements.additional' maxLength={3000}
          placeholder='Add additional requirements or notes here'
          className='w-full h-24 p-4 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-purple-500 outline-none'
        />
      </div>
    </div>
  );
};

export default Requirements;
